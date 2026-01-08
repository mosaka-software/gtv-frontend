import { useRef, useState, useCallback } from 'react';
import { Video, type AVPlaybackStatus } from 'expo-av';
import type { PlaybackState } from './VideoPlayer.types';

export const parsePlaybackStatus = (status: AVPlaybackStatus): PlaybackState | null => {
    if (!status.isLoaded) {
        return null;
    }
    return {
        isPlaying: status.isPlaying,
        isBuffering: status.isBuffering,
        currentTime: status.positionMillis,
        duration: status.durationMillis || 0,
        didJustFinish: status.didJustFinish,
    };
};

interface UseVideoPlayerOptions {
    uri: string;
    onPlaybackStatusUpdate?: (status: AVPlaybackStatus) => void;
    onError?: (error: string) => void;
    onLoad?: () => void;
}

export const useVideoPlayer = ({
    uri,
    onPlaybackStatusUpdate,
    onError,
    onLoad,
}: UseVideoPlayerOptions) => {
    const videoRef = useRef<Video>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [playbackState, setPlaybackState] = useState<PlaybackState>({
        isPlaying: false,
        isBuffering: false,
        currentTime: 0,
        duration: 0,
        didJustFinish: false,
    });

    const handlePlaybackStatusUpdate = useCallback(
        (status: AVPlaybackStatus) => {
            if (status.isLoaded) {
                setIsLoading(false);
                setPlaybackState({
                    isPlaying: status.isPlaying,
                    isBuffering: status.isBuffering,
                    currentTime: status.positionMillis,
                    duration: status.durationMillis || 0,
                    didJustFinish: status.didJustFinish,
                });
            }
            onPlaybackStatusUpdate?.(status);
        },
        [onPlaybackStatusUpdate]
    );

    const handleLoad = useCallback(() => {
        setIsLoading(false);
        setError(null);
        onLoad?.();
    }, [onLoad]);

    const handleError = useCallback(
        (errorMessage: string) => {
            setIsLoading(false);
            setError(errorMessage);
            onError?.(errorMessage);
        },
        [onError]
    );

    const handleRetry = useCallback(async () => {
        setError(null);
        setIsLoading(true);
        try {
            await videoRef.current?.unloadAsync();
            await videoRef.current?.loadAsync({ uri }, {}, false);
            await videoRef.current?.playAsync();
        } catch (e) {
            handleError(e instanceof Error ? e.message : 'Failed to reload video');
        }
    }, [uri, handleError]);

    const togglePlayPause = useCallback(async () => {
        if (playbackState.isPlaying) {
            await videoRef.current?.pauseAsync();
        } else {
            await videoRef.current?.playAsync();
        }
    }, [playbackState.isPlaying]);

    const seekTo = useCallback(async (positionMillis: number) => {
        await videoRef.current?.setPositionAsync(positionMillis);
    }, []);

    return {
        videoRef,
        isLoading,
        error,
        playbackState,
        handlePlaybackStatusUpdate,
        handleLoad,
        handleError,
        handleRetry,
        togglePlayPause,
        seekTo,
    };
};
