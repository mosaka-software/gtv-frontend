import { useEffect, useRef, useState, useCallback } from 'react';
import { Animated } from 'react-native';

const CONTROLS_HIDE_DELAY = 3000; // 3 seconds

interface UseVideoControlsOptions {
    isPlaying: boolean;
    onPlayPause: () => void;
    onSeek: (positionMillis: number) => void;
}

export const useVideoControls = ({
    isPlaying,
    onPlayPause,
    onSeek,
}: UseVideoControlsOptions) => {
    const [controlsVisible, setControlsVisible] = useState(true);
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const clearHideTimeout = useCallback(() => {
        if (hideTimeoutRef.current) {
            clearTimeout(hideTimeoutRef.current);
            hideTimeoutRef.current = null;
        }
    }, []);

    const fadeIn = useCallback(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [fadeAnim]);

    const fadeOut = useCallback(() => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => setControlsVisible(false));
    }, [fadeAnim]);

    const showControls = useCallback(() => {
        clearHideTimeout();
        setControlsVisible(true);
        fadeIn();

        // Auto-hide after delay if playing
        if (isPlaying) {
            hideTimeoutRef.current = setTimeout(fadeOut, CONTROLS_HIDE_DELAY);
        }
    }, [isPlaying, clearHideTimeout, fadeIn, fadeOut]);

    const handlePress = useCallback(() => {
        if (!controlsVisible) {
            showControls();
        } else {
            onPlayPause();
            showControls();
        }
    }, [controlsVisible, onPlayPause, showControls]);

    const handleSeek = useCallback(
        (positionMillis: number) => {
            onSeek(positionMillis);
            showControls();
        },
        [onSeek, showControls]
    );

    // Keep controls visible when paused, auto-hide when playing
    useEffect(() => {
        if (isPlaying) {
            showControls();
        } else {
            clearHideTimeout();
            setControlsVisible(true);
            fadeIn();
        }

        return clearHideTimeout;
    }, [isPlaying, showControls, clearHideTimeout, fadeIn]);

    return {
        controlsVisible,
        fadeAnim,
        handlePress,
        handleSeek,
    };
};
