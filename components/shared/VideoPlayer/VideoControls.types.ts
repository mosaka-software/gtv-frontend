export interface VideoControlsProps {
    isPlaying: boolean;
    isBuffering: boolean;
    currentTime: number;  // milliseconds
    duration: number;     // milliseconds
    onPlayPause: () => void;
    onSeek: (positionMillis: number) => void;
}
