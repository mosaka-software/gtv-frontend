import React from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { Video, ResizeMode } from 'expo-av';

import { makeStyles } from './VideoPlayer.styles';
import { useVideoPlayer } from './useVideoPlayer';
import type { VideoPlayerProps } from './VideoPlayer.types';

const VideoPlayer: React.FC<VideoPlayerProps> = ({
    uri,
    autoPlay = false,
    onPlaybackStatusUpdate,
    onError,
    onLoad,
}) => {
    const styles = makeStyles();
    const {
        videoRef,
        isLoading,
        error,
        handlePlaybackStatusUpdate,
        handleLoad,
        handleError,
        handleRetry,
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
        </View>
    );
};

export default VideoPlayer;
