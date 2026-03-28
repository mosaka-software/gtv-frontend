import type { AVPlaybackStatus } from 'expo-av';

// Public HLS test stream (Apple's test video) - replace with actual Bunny.net URL
export const TEST_HLS_URL = 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8';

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
