'use client';

/**
 * VideoUploadProvider
 *
 * A global provider that manages in-progress video uploads across page
 * navigation. Because this lives at the layout level it stays mounted
 * even when the user navigates away from the create page, so the TUS
 * upload continues and the episode is created on completion.
 *
 * Usage in create pages:
 *   const { startEpisodeUpload } = useVideoUploadContext();
 *   await startEpisodeUpload(file, { seriesId, episodeTitle, priceCents });
 *   router.push('/series/my-slug');  // navigate immediately
 */

import { createContext, useContext, useState, useRef, useCallback } from 'react';
import * as tus from 'tus-js-client';
import {
  videoService,
  episodeService,
  ReleaseType,
  analyticsService,
  type TusUploadCredentials,
} from '@guillotine/shared';

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';

/** True when a tus error looks like Bunny's presigned credentials expired. */
function isAuthExpiryError(error: Error | tus.DetailedError): boolean {
  const detailed = error as Partial<tus.DetailedError>;
  const status = detailed.originalResponse?.getStatus?.();
  if (status === 401 || status === 403) return true;
  const message = (error.message || '').toLowerCase();
  return (
    message.includes('signature') ||
    message.includes('expired') ||
    message.includes('unauthorized') ||
    message.includes('forbidden')
  );
}

export interface EpisodeUploadParams {
  seriesId: number;
  episodeTitle: string;
  priceCents: number;
}

interface PendingEpisode extends EpisodeUploadParams {
  progress: number;
  status: 'uploading' | 'creating' | 'done' | 'error';
  errorMessage?: string;
}

interface VideoUploadContextValue {
  pendingEpisode: PendingEpisode | null;
  startEpisodeUpload: (file: File, params: EpisodeUploadParams) => Promise<void>;
}

const VideoUploadContext = createContext<VideoUploadContextValue | null>(null);

export function useVideoUploadContext() {
  const ctx = useContext(VideoUploadContext);
  if (!ctx) throw new Error('useVideoUploadContext must be used inside VideoUploadProvider');
  return ctx;
}

export function VideoUploadProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<PendingEpisode | null>(null);
  const uploadRef = useRef<tus.Upload | null>(null);

  const startEpisodeUpload = useCallback(
    async (file: File, { seriesId, episodeTitle, priceCents }: EpisodeUploadParams) => {
      setPending({ seriesId, episodeTitle, priceCents, progress: 0, status: 'uploading' });

      let stage: 'init' | 'uploading' | 'creating' = 'init';
      const startedAt = Date.now();
      analyticsService.track('episode_upload_started', {
        series_id: seriesId,
        file_size: file.size,
        file_type: file.type,
        price_cents: priceCents,
        source: 'video_upload_provider',
      });

      try {
        // Use the real episode title for Bunny's library entry (and as the
        // metadata title) so the dashboard stays browsable.
        const bunnyTitle = episodeTitle?.trim() || `video-${Date.now()}`;
        let credentials: TusUploadCredentials =
          await videoService.createVideoUpload(bunnyTitle);
        stage = 'uploading';

        // tus-js-client only invokes onError once and then ends the upload.
        // If the error is a presigned-credential expiry (Bunny URLs expire ~24h
        // after issue, easy to hit on slow connections), fetch fresh credentials
        // and resume from the current byte offset.
        await new Promise<void>((resolve, reject) => {
          let refreshAttempted = false;
          let resumeUrl: string | null = null;

          const buildUpload = () => {
            const options: tus.UploadOptions = {
              endpoint: BUNNY_TUS_ENDPOINT,
              retryDelays: [0, 3000, 5000, 10000, 20000],
              headers: {
                AuthorizationSignature: credentials.signature,
                AuthorizationExpire: credentials.expirationTime,
                VideoId: credentials.videoId,
                LibraryId: credentials.libraryId,
              },
              metadata: {
                filetype: file.type || 'video/mp4',
                title: bunnyTitle,
              },
              onProgress: (uploaded, total) => {
                setPending((p) => (p ? { ...p, progress: uploaded / total } : p));
              },
              onSuccess: () => resolve(),
              onError: async (error) => {
                if (refreshAttempted || !isAuthExpiryError(error)) {
                  reject(error);
                  return;
                }
                refreshAttempted = true;
                try {
                  console.log(
                    'TUS auth error — refreshing Bunny credentials and resuming',
                  );
                  // Re-sign the SAME bunny video. Bunny signatures are scoped
                  // to a specific video_id, so we can't just patch a new
                  // signature onto the old id.
                  credentials = await videoService.refreshVideoCredentials(
                    credentials.videoId,
                  );
                  resumeUrl = uploadRef.current?.url ?? null;
                  buildUpload();
                } catch (refreshErr) {
                  reject(refreshErr);
                }
              },
            };
            if (resumeUrl) {
              options.uploadUrl = resumeUrl;
            }
            const upload = new tus.Upload(file, options);
            uploadRef.current = upload;
            upload.start();
          };

          buildUpload();
        });

        analyticsService.track('episode_upload_succeeded', {
          series_id: seriesId,
          bunny_id: credentials.videoId,
          duration_ms: Date.now() - startedAt,
          file_size: file.size,
        });

        stage = 'creating';
        setPending((p) => (p ? { ...p, status: 'creating' } : p));

        await episodeService.create({
          series_id: seriesId,
          title: episodeTitle,
          description: '',
          bunny_id: credentials.videoId,
          release_type: ReleaseType.IMMEDIATE,
          release_params: {},
          price: priceCents,
          currency: 'usd',
          hidden: false,
        });

        analyticsService.track('episode_published', {
          series_id: seriesId,
          bunny_id: credentials.videoId,
          price_cents: priceCents,
        });

        setPending(null);
      } catch (err) {
        console.error('[VideoUploadProvider] Episode upload failed:', err);
        let errorMessage: string;
        if (stage === 'init') {
          errorMessage = 'Could not start upload. Check your connection and try again.';
        } else if (stage === 'uploading') {
          errorMessage = 'Upload interrupted. Your series was saved — try re-uploading from Studio.';
        } else {
          errorMessage = 'Video uploaded. Episode creation failed — add it manually from Studio.';
        }
        analyticsService.trackError(
          stage === 'creating' ? 'episode_publish_failed' : 'episode_upload_failed',
          err instanceof Error ? err.message : String(err),
          {
            endpoint:
              stage === 'creating'
                ? 'episodeService.create'
                : stage === 'uploading'
                  ? 'tus/upload'
                  : 'videoService.createVideoUpload',
            stack: err instanceof Error ? err.stack : undefined,
          },
        );
        setPending((p) => (p ? { ...p, status: 'error', errorMessage } : p));
      }
    },
    [],
  );

  return (
    <VideoUploadContext.Provider value={{ pendingEpisode: pending, startEpisodeUpload }}>
      {children}

      {/* Floating upload progress indicator — visible across all pages */}
      {pending && pending.status === 'uploading' && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-guillotine-accent/40 bg-guillotine-accent/[0.12] backdrop-blur-md px-4 py-3 text-xs max-w-[260px] shadow-lg shadow-guillotine-accent/10">
          <p className="font-medium text-guillotine-text mb-2 truncate">{pending.episodeTitle}</p>
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-1">
            <div
              className="h-full bg-guillotine-accent rounded-full transition-all duration-300"
              style={{ width: `${Math.round(pending.progress * 100)}%` }}
            />
          </div>
          <p className="text-guillotine-text-secondary">
            Uploading… {Math.round(pending.progress * 100)}%
          </p>
        </div>
      )}
      {pending && pending.status === 'creating' && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-guillotine-accent/40 bg-guillotine-accent/[0.12] backdrop-blur-md px-4 py-3 text-xs max-w-[260px] shadow-lg shadow-guillotine-accent/10">
          <p className="font-medium text-guillotine-text">Finalising episode…</p>
        </div>
      )}
      {pending && pending.status === 'error' && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-red-500/30 bg-black/90 backdrop-blur-md px-4 py-3 text-xs max-w-[260px] shadow-lg">
          <p className="font-medium text-red-400 mb-1">Upload failed</p>
          <p className="text-guillotine-text-secondary leading-relaxed">{pending.errorMessage}</p>
          <button
            onClick={() => setPending(null)}
            className="mt-2 text-guillotine-text-secondary hover:text-guillotine-text transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}
    </VideoUploadContext.Provider>
  );
}
