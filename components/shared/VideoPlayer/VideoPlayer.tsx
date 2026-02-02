import React from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert } from 'react-native';
import { Video, ResizeMode } from 'expo-av';

import { makeStyles } from './VideoPlayer.styles';
import { useVideoPlayer } from './useVideoPlayer';
import VideoControls from './VideoControls';
import type { VideoPlayerProps } from './VideoPlayer.types';

const VideoPlayer: React.FC<VideoPlayerProps> = ({
    uri,
    autoPlay = false,
    showControls = true,
    onPlaybackStatusUpdate,
    onError,
    onLoad,
}) => {
    const styles = makeStyles();
    const {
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
    } = useVideoPlayer({ uri, onPlaybackStatusUpdate, onError, onLoad });

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable style={styles.retryButton} onPress={handleRetry}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Video
                ref={videoRef}
                source={{ uri }}
                style={styles.video}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={autoPlay}
                isLooping={false}
                onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
                onLoad={handleLoad}
                onError={(e) => handleError(e || 'Unknown playback error')}
            />
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fff" />
                </View>
            )}
            {showControls && !isLoading && (
                <VideoControls
                    isPlaying={playbackState.isPlaying}
                    isBuffering={playbackState.isBuffering}
                    currentTime={playbackState.currentTime}
                    duration={playbackState.duration}
                    onPlayPause={togglePlayPause}
                    onSeek={seekTo}
                />
            )}
        </View>
    );
};

export default VideoPlayer;
