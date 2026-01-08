import React from 'react';
import { View, Text, Pressable, ActivityIndicator, Animated } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';

import { makeStyles } from './VideoControls.styles';
import { useVideoControls } from './useVideoControls';
import type { VideoControlsProps } from './VideoControls.types';

const formatTime = (millis: number): string => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const VideoControls: React.FC<VideoControlsProps> = ({
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    onPlayPause,
    onSeek,
}) => {
    const styles = makeStyles();
    const { controlsVisible, fadeAnim, handlePress, handleSeek } = useVideoControls({
        isPlaying,
        onPlayPause,
        onSeek,
    });

    return (
        <Pressable style={styles.container} onPress={handlePress}>
            {/* Center play/pause button */}
            <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
                {isBuffering ? (
                    <ActivityIndicator size="large" color="#fff" />
                ) : controlsVisible ? (
                    <View style={styles.playPauseButton}>
                        <Ionicons
                            name={isPlaying ? 'pause' : 'play'}
                            size={32}
                            color="#fff"
                            style={isPlaying ? undefined : styles.playIcon}
                        />
                    </View>
                ) : null}
            </Animated.View>

            {/* Bottom controls */}
            <Animated.View style={[styles.bottomControls, { opacity: fadeAnim }]}>
                <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={duration}
                    value={currentTime}
                    onSlidingComplete={handleSeek}
                    minimumTrackTintColor="#fff"
                    maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                    thumbTintColor="#fff"
                />
                <View style={styles.timeContainer}>
                    <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                </View>
            </Animated.View>
        </Pressable>
    );
};

export default VideoControls;
