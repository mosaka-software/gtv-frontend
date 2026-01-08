import type { AVPlaybackStatus } from 'expo-av';

// Public HLS test stream (Big Buck Bunny) - replace with actual Bunny.net URL
export const TEST_HLS_URL = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';

export interface VideoPlayerProps {
    uri: string;
    autoPlay?: boolean;
    showControls?: boolean;
    onPlaybackStatusUpdate?: (status: AVPlaybackStatus) => void;
    onError?: (error: string) => void;
    onLoad?: () => void;
}

// Helper type for parsed playback status
export interface PlaybackState {
    isPlaying: boolean;
    isBuffering: boolean;
    currentTime: number;
    duration: number;
    didJustFinish: boolean;
}
