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

import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as tus from 'tus-js-client';
import {
  videoService,
  episodeService,
  ReleaseType,
  analyticsService,
  type TusUploadCredentials,
} from '@guillotine/shared';
import { useToast } from './ToastProvider';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Stop polling Bunny after this many attempts (~10s each) so the sticky
 *  indicator never hangs forever if encoding stalls. The on-page hero poll
 *  in FilmSpotlight continues independently for owners viewing the page. */
const MAX_PROCESSING_POLLS = 90; // ~15 minutes

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';

/** sessionStorage key for the record that lets the sticky indicator survive a
 *  page refresh DURING the processing phase. We persist only once bytes are
 *  uploaded and the episode row exists — at that point the video is safe on
 *  Bunny's side, so on reload we just resume polling and re-show the indicator.
 *  The uploading phase can't be persisted (the File and tus.Upload live only in
 *  memory), which is why refreshing mid-upload aborts the upload. */
const PROCESSING_STORAGE_KEY = 'gtv_processing_upload';

/** Don't resume a record older than this — a stale one means the video finished
 *  long ago (or the poll already gave up), and resuming would fire a misplaced
 *  "ready!" toast on an unrelated page load. */
const PROCESSING_RESUME_MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

interface PersistedProcessing {
  bunnyId: string;
  seriesId: number;
  episodeTitle: string;
  priceCents: number;
  startedAt: number;
}

function writePersistedProcessing(rec: PersistedProcessing) {
  try {
    sessionStorage.setItem(PROCESSING_STORAGE_KEY, JSON.stringify(rec));
  } catch {
    /* sessionStorage unavailable — the indicator just won't survive a refresh */
  }
}

function clearPersistedProcessing() {
  try {
    sessionStorage.removeItem(PROCESSING_STORAGE_KEY);
  } catch {
    /* no-op */
  }
}

function readPersistedProcessing(): PersistedProcessing | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PROCESSING_STORAGE_KEY);
    if (!raw) return null;
    const rec = JSON.parse(raw) as PersistedProcessing;
    if (!rec?.bunnyId || Date.now() - rec.startedAt > PROCESSING_RESUME_MAX_AGE_MS) {
      clearPersistedProcessing();
      return null;
    }
    return rec;
  } catch {
    clearPersistedProcessing();
    return null;
  }
}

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
  /** Optional episode metadata. The film and series-pilot flows omit these and
   *  publish a simple immediately-released episode; the standalone create-episode
   *  form supplies them. Defaults mirror the previously hardcoded film behaviour,
   *  so existing callers are unaffected. */
  description?: string;
  releaseType?: ReleaseType;
  releaseParams?: Record<string, unknown>;
  season?: string;
  currency?: string;
  hidden?: boolean;
}

interface PendingEpisode extends EpisodeUploadParams {
  progress: number;
  status: 'uploading' | 'creating' | 'processing' | 'done' | 'error';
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
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // Bumped on every new upload so a stale processing-poll loop can't clobber
  // the state of a newer upload (or resurrect a cleared indicator).
  const generationRef = useRef(0);

  // Poll Bunny's encoding status after the episode is created. Keeps the
  // sticky indicator on "Processing…" until the video is genuinely ready,
  // then refreshes the page data and notifies the user — works across pages
  // because this provider is mounted at the layout root.
  const pollProcessingUntilReady = useCallback(
    async (bunnyId: string, seriesId: number, generation: number) => {
      for (let attempt = 0; attempt < MAX_PROCESSING_POLLS; attempt++) {
        await delay(10_000);
        if (generationRef.current !== generation) return; // superseded by a newer upload
        let status: string;
        try {
          // Poll by bunny_id — POST /episode returns 201 with no body, so we
          // don't have the new episode_id here. This endpoint exists for exactly
          // this case (status without an episode_id).
          ({ status } = await videoService.getVideoStatusByBunnyId(bunnyId));
        } catch {
          continue; // transient error — retry on the next tick
        }
        if (generationRef.current !== generation) return;
        if (status === 'ready') {
          clearPersistedProcessing();
          queryClient.invalidateQueries({ queryKey: ['episodes', seriesId] });
          showToast('Your video is ready to play!', 'success');
          setPending(null);
          return;
        }
        if (status === 'failed') {
          clearPersistedProcessing();
          setPending((p) =>
            p
              ? { ...p, status: 'error', errorMessage: 'Video processing failed. Try re-uploading from Studio.' }
              : p,
          );
          return;
        }
      }
      // Encoding is taking unusually long — stop the sticky indicator so it
      // doesn't hang forever. The on-page hero poll keeps watching for owners.
      if (generationRef.current === generation) {
        clearPersistedProcessing();
        setPending(null);
      }
    },
    [queryClient, showToast],
  );

  const startEpisodeUpload = useCallback(
    async (file: File, params: EpisodeUploadParams) => {
      const { seriesId, episodeTitle, priceCents } = params;
      const generation = ++generationRef.current;
      setPending({ ...params, progress: 0, status: 'uploading' });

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
          description: params.description ?? '',
          bunny_id: credentials.videoId,
          release_type: params.releaseType ?? ReleaseType.IMMEDIATE,
          release_params: params.releaseParams ?? {},
          price: priceCents,
          currency: params.currency ?? 'usd',
          hidden: params.hidden ?? false,
          season: params.season || undefined,
        });

        analyticsService.track('episode_published', {
          series_id: seriesId,
          bunny_id: credentials.videoId,
          price_cents: priceCents,
          release_type: params.releaseType ?? ReleaseType.IMMEDIATE,
        });

        // Refetch the series page's episode list so the new episode appears
        // without a manual refresh. Prefix match covers the per-user variants
        // of the key (['episodes', seriesId, userId]).
        queryClient.invalidateQueries({ queryKey: ['episodes', seriesId] });

        // Bytes are uploaded and the episode exists, but Bunny still has to
        // encode the video server-side. Keep the sticky indicator alive through
        // that phase so the user always has cross-page feedback, then notify
        // when it's actually ready to play. Persist just enough to resume this
        // poll and re-show the indicator if the tab is refreshed during encoding
        // (the video itself is safe on Bunny at this point).
        writePersistedProcessing({
          bunnyId: credentials.videoId,
          seriesId,
          episodeTitle,
          priceCents,
          startedAt: Date.now(),
        });
        setPending((p) => (p ? { ...p, status: 'processing', progress: 1 } : p));
        await pollProcessingUntilReady(credentials.videoId, seriesId, generation);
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
    [queryClient, pollProcessingUntilReady],
  );

  // If the tab reloaded while a video was still encoding, restore the sticky
  // indicator and resume polling. Runs once per full page load (the provider is
  // layout-mounted and doesn't remount on client-side navigation). Only the
  // processing phase is recoverable — the uploading phase's bytes live in memory
  // and are gone after a refresh.
  useEffect(() => {
    const persisted = readPersistedProcessing();
    if (!persisted) return;
    const generation = ++generationRef.current;
    setPending({
      seriesId: persisted.seriesId,
      episodeTitle: persisted.episodeTitle,
      priceCents: persisted.priceCents,
      progress: 1,
      status: 'processing',
    });
    void pollProcessingUntilReady(persisted.bunnyId, persisted.seriesId, generation);
    // Mount-only: resume once per page load; pollProcessingUntilReady is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Warn before a refresh/close that would abort an in-flight upload — the bytes
  // and the tus.Upload live only in memory, so there's no resuming them. We only
  // guard the uploading/finalising phases; the processing phase is recoverable
  // (see the resume effect above), so we don't nag during it.
  useEffect(() => {
    const inUploadPhase = pending?.status === 'uploading' || pending?.status === 'creating';
    if (!inUploadPhase) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; // Chrome requires returnValue to be set to trigger the prompt
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [pending?.status]);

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
      {pending && pending.status === 'processing' && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-guillotine-accent/40 bg-guillotine-accent/[0.12] backdrop-blur-md px-4 py-3 text-xs max-w-[260px] shadow-lg shadow-guillotine-accent/10">
          <div className="flex items-center gap-2 mb-1">
            <svg className="animate-spin w-3.5 h-3.5 shrink-0 text-guillotine-accent" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <p className="font-medium text-guillotine-text truncate">{pending.episodeTitle}</p>
          </div>
          <p className="text-guillotine-text-secondary leading-relaxed">
            Processing your video… we&apos;ll let you know when it&apos;s ready to play.
          </p>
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
