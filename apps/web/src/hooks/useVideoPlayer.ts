'use client';

import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { analyticsService } from '@guillotine/shared';

interface UseHlsPlayerOptions {
    /** Properties attached to the episode_stream_started event when bytes
     *  first start flowing. Pass episode_id/series_id/etc. so the analytics
     *  funnel can join. */
    streamEventProps?: Record<string, unknown>;
    /** Called when playback fails with an auth error — typically the signed CDN
     *  token expiring mid-stream (HLS 401/403 on a segment or playlist). Should
     *  return a fresh playback URL, or null if one can't be obtained. The player
     *  reloads in place and resumes from the same position. Without this, an
     *  expired token kills playback silently (no hls.js error handler was wired
     *  before). */
    onAuthError?: () => Promise<string | null>;
}

export function useHlsPlayer(src: string | null, options?: UseHlsPlayerOptions) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamStartedRef = useRef(false);

    // Keep the latest onAuthError reachable from inside the player-setup effect
    // without adding it to the deps (deps are intentionally [src] only, so we
    // don't tear down and rebuild the player on every parent render).
    const onAuthErrorRef = useRef(options?.onAuthError);
    onAuthErrorRef.current = options?.onAuthError;

    // Reset the "stream started" guard whenever the source changes — a new
    // episode with the same player should fire again.
    useEffect(() => {
        streamStartedRef.current = false;
    }, [src]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !src) return;

        let hls: Hls | null = null;
        // Guards a single in-flight token refresh so a burst of error events
        // (or the replacement URL also failing) can't spawn a reload loop.
        let refreshing = false;

        /** Fetch a fresh signed URL and reload in place, preserving the current
         *  playback position. `reload` performs the engine-specific swap and is
         *  responsible for clearing `refreshing` once the new source is live. */
        const refreshSource = (
            reload: (freshUrl: string, resumeAt: number) => void,
        ) => {
            const onAuthError = onAuthErrorRef.current;
            if (!onAuthError || refreshing) return;
            refreshing = true;
            const resumeAt = video.currentTime;
            analyticsService.track('episode_playback_token_refresh', {
                ...(options?.streamEventProps ?? {}),
            });
            onAuthError()
                .then((freshUrl) => {
                    if (freshUrl) {
                        reload(freshUrl, resumeAt);
                    } else {
                        refreshing = false;
                        analyticsService.trackError(
                            'episode_playback_token_refresh_failed',
                            'No fresh playback URL returned',
                            { ...(options?.streamEventProps ?? {}) },
                        );
                    }
                })
                .catch((err) => {
                    refreshing = false;
                    analyticsService.trackError(
                        'episode_playback_token_refresh_failed',
                        err instanceof Error ? err.message : String(err),
                        { ...(options?.streamEventProps ?? {}) },
                    );
                });
        };

        // Safari native-HLS path hides the HTTP status, so any fatal media error
        // after playback started is treated as a possible token expiry and we
        // attempt a single re-auth. Declared here so cleanup can always remove
        // it (removing a never-added listener is a harmless no-op).
        const handleNativeError = () => {
            refreshSource((freshUrl, resumeAt) => {
                const onLoaded = () => {
                    video.removeEventListener('loadedmetadata', onLoaded);
                    if (resumeAt > 0) video.currentTime = resumeAt;
                    void video.play().catch(() => {});
                    refreshing = false;
                };
                video.addEventListener('loadedmetadata', onLoaded);
                video.src = freshUrl;
                video.load();
            });
        };

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Safari native HLS
            video.src = src;
            video.addEventListener('error', handleNativeError);
        } else if (Hls.isSupported()) {
            hls = new Hls();
            hls.loadSource(src);
            hls.attachMedia(video);

            hls.on(Hls.Events.ERROR, (_event, data) => {
                if (!data.fatal) return;
                const status = (data.response as { code?: number } | undefined)?.code;
                const isAuthError = status === 401 || status === 403;

                if (isAuthError) {
                    refreshSource((freshUrl, resumeAt) => {
                        const currentHls = hls;
                        if (!currentHls) {
                            refreshing = false;
                            return;
                        }
                        currentHls.once(Hls.Events.MANIFEST_PARSED, () => {
                            if (resumeAt > 0) video.currentTime = resumeAt;
                            void video.play().catch(() => {});
                            refreshing = false;
                        });
                        currentHls.loadSource(freshUrl);
                    });
                    return;
                }

                // Non-auth fatal errors: lean on hls.js's built-in recovery
                // rather than dying. A transient network blip retries; a media
                // (decode) error is recovered; anything else is unrecoverable.
                switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                        hls?.startLoad();
                        break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        hls?.recoverMediaError();
                        break;
                    default:
                        hls?.destroy();
                        break;
                }
            });
        }

        // Fire once when bytes actually start flowing. 'playing' is the right
        // event because it fires after buffering, not just on a play() call —
        // matches what a viewer actually experiences as "the video started."
        const handlePlaying = () => {
            if (streamStartedRef.current) return;
            streamStartedRef.current = true;
            analyticsService.track('episode_stream_started', {
                ...(options?.streamEventProps ?? {}),
            });
        };
        video.addEventListener('playing', handlePlaying);

        return () => {
            video.removeEventListener('playing', handlePlaying);
            video.removeEventListener('error', handleNativeError);
            if (hls) hls.destroy();
        };
        // streamEventProps/onAuthError are captured by closure/ref; intentionally
        // not in deps to avoid re-running setup on every render. If the props
        // legitimately change, callers should also pass a new src.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [src]);

    return videoRef;
}
