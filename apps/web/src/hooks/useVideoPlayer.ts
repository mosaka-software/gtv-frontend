'use client';

import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { analyticsService } from '@guillotine/shared';

interface UseHlsPlayerOptions {
    /** Properties attached to the episode_stream_started event when bytes
     *  first start flowing. Pass episode_id/series_id/etc. so the analytics
     *  funnel can join. */
    streamEventProps?: Record<string, unknown>;
}

export function useHlsPlayer(src: string | null, options?: UseHlsPlayerOptions) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamStartedRef = useRef(false);

    // Reset the "stream started" guard whenever the source changes — a new
    // episode with the same player should fire again.
    useEffect(() => {
        streamStartedRef.current = false;
    }, [src]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !src) return;

        let hls: Hls | null = null;

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Safari native HLS
            video.src = src;
        } else if (Hls.isSupported()) {
            hls = new Hls();
            hls.loadSource(src);
            hls.attachMedia(video);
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
            if (hls) hls.destroy();
        };
        // streamEventProps is captured by closure; intentionally not in deps to
        // avoid re-running setup on every render. If the props legitimately
        // change, callers should also pass a new src.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [src]);

    return videoRef;
}
