'use client';

import { useEffect, useRef, useState } from 'react';
import { videoService, type VideoProcessingStatus } from '@guillotine/shared';

/**
 * Polls /videos/status/{episodeId} every 10s while status is 'processing'.
 * Calls onReady when the status transitions from 'processing' → 'ready'.
 * Only runs when enabled=true (pass false for non-owner viewers).
 */
export function useVideoProcessingStatus(
    episodeId: number | null | undefined,
    enabled: boolean,
    onReady?: () => void,
): VideoProcessingStatus | null {
    const [status, setStatus] = useState<VideoProcessingStatus | null>(null);
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    useEffect(() => {
        if (!episodeId || !enabled) return;

        let cancelled = false;
        let timeoutId: ReturnType<typeof setTimeout>;
        let prev: VideoProcessingStatus | null = null;

        const poll = async () => {
            try {
                const result = await videoService.getVideoStatus(episodeId);
                if (cancelled) return;

                const next = result.status;
                if (prev === 'processing' && next === 'ready') {
                    onReadyRef.current?.();
                }
                prev = next;
                setStatus(next);

                if (next === 'processing') {
                    timeoutId = setTimeout(poll, 10_000);
                }
            } catch {
                if (!cancelled) {
                    timeoutId = setTimeout(poll, 15_000);
                }
            }
        };

        poll();

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [episodeId, enabled]);

    return status;
}
