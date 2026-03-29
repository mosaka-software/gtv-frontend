'use client';

import { useHlsPlayer } from '@/hooks/useVideoPlayer';

interface VideoPlayerProps {
    src: string | null;
    className?: string;
}

export function VideoPlayer({ src, className = '' }: VideoPlayerProps) {
    const videoRef = useHlsPlayer(src);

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
