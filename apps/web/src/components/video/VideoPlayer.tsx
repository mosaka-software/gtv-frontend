'use client';

import { useHlsPlayer } from '@/hooks/useVideoPlayer';

interface VideoPlayerProps {
    src: string | null;
    className?: string;
    /** Properties forwarded to the episode_stream_started analytics event. */
    streamEventProps?: Record<string, unknown>;
    /** Re-fetch a fresh signed playback URL when the CDN token expires
     *  mid-stream. Returns the new URL, or null if unavailable. */
    onAuthError?: () => Promise<string | null>;
}

export function VideoPlayer({ src, className = '', streamEventProps, onAuthError }: VideoPlayerProps) {
    const videoRef = useHlsPlayer(src, { streamEventProps, onAuthError });

    if (!src) return null;

    return (
        <div className={`relative aspect-video bg-guillotine-bg-secondary rounded-xl overflow-hidden ${className}`}>
            <video
                ref={videoRef}
                controls
                className="w-full h-full"
                playsInline
            />
        </div>
    );
}
