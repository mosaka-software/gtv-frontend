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
import { videoService, episodeService, ReleaseType } from '@guillotine/shared';

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';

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

      try {
        const credentials = await videoService.createVideoUpload(`video-${Date.now()}`);
        stage = 'uploading';

        await new Promise<void>((resolve, reject) => {
          const upload = new tus.Upload(file, {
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
              title: `video-${Date.now()}`,
            },
            onProgress: (uploaded, total) => {
              setPending((p) => (p ? { ...p, progress: uploaded / total } : p));
            },
            onSuccess: () => resolve(),
            onError: reject,
          });
          uploadRef.current = upload;
          upload.start();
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
