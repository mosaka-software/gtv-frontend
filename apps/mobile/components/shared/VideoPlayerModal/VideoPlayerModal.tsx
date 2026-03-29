import React from 'react';
import { Modal, View, Pressable, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import VideoPlayer from '../VideoPlayer';
import { makeStyles } from './VideoPlayerModal.styles';
import type { VideoPlayerModalProps } from './VideoPlayerModal.types';

const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
    visible,
    videoUri,
    onClose,
}) => {
    const styles = makeStyles();

    return (
        <Modal
            visible={visible}
            animationType="fade"
            presentationStyle="fullScreen"
            statusBarTranslucent
            supportedOrientations={['portrait', 'landscape']}
            onRequestClose={onClose}
        >
            <StatusBar hidden translucent backgroundColor="transparent" />
            <View style={styles.modal}>
                <View style={styles.container}>
                    <VideoPlayer uri={videoUri} autoPlay />
                </View>
                <Pressable style={styles.closeButton} onPress={onClose}>
                    <Ionicons name="close" size={24} color="#fff" />
                </Pressable>
            </View>
        </Modal>
    );
};

export default VideoPlayerModal;
