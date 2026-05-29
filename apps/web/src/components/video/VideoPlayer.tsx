'use client';

import { useHlsPlayer } from '@/hooks/useVideoPlayer';

interface VideoPlayerProps {
    src: string | null;
    className?: string;
    /** Properties forwarded to the episode_stream_started analytics event. */
    streamEventProps?: Record<string, unknown>;
}

export function VideoPlayer({ src, className = '', streamEventProps }: VideoPlayerProps) {
    const videoRef = useHlsPlayer(src, { streamEventProps });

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
