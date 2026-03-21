import { useCallback } from 'react';
import { ActionSheetIOS, Alert, Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import type { Episode } from '@/services/episode/episode.service';
import {
    buildEpisodeShareUrl,
    buildShareMessage,
    copyLinkFallback,
    shareWithMedia,
} from './share';

const MAX_VIDEO_DURATION_SECONDS = 30;

export const useEpisodeShare = (seriesId: number) => {
    const copyToTmp = async (sourceUri: string, ext: string): Promise<string> => {
        const cacheUri = Paths.cache.uri.replace(/\/+$/, '');
        const destUri = `${cacheUri}/share_${Date.now()}${ext}`;
        const source = new File(sourceUri);
        const dest = new File(destUri);
        console.log('[share] Copying from:', sourceUri, 'to:', destUri);
        await source.copy(dest);
        console.log('[share] Copy complete');
        return destUri;
    };

    const handleShareThumbnail = useCallback(async (episode: Episode) => {
        try {
            const url = buildEpisodeShareUrl(seriesId, episode.id);
            const message = buildShareMessage(episode.title, url);

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                quality: 0.8,
            });

            if (result.canceled) return;

            const asset = result.assets[0];
            const ext = asset.uri.match(/\.\w+$/)?.[0] ?? '.jpg';
            const tmpUri = await copyToTmp(asset.uri, ext);
            await shareWithMedia(tmpUri, message);
        } catch (err) {
            console.error('Share thumbnail error:', err);
            Alert.alert('Share Failed', 'Something went wrong while sharing. Please try again.');
        }
    }, [seriesId]);

    const handleShareVideoClip = useCallback(async (episode: Episode) => {
        try {
            const url = buildEpisodeShareUrl(seriesId, episode.id);
            const message = buildShareMessage(episode.title, url);

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['videos'],
            });

            if (result.canceled) return;

            const asset = result.assets[0];
            const durationSeconds = (asset.duration ?? 0) / 1000;

            if (durationSeconds > MAX_VIDEO_DURATION_SECONDS) {
                Alert.alert(
                    'Video Too Long',
                    `Please select a video that is ${MAX_VIDEO_DURATION_SECONDS} seconds or less.`,
                );
                return;
            }

            const ext = asset.uri.match(/\.\w+$/)?.[0] ?? '.mov';
            const tmpUri = await copyToTmp(asset.uri, ext);
            await shareWithMedia(tmpUri, message);
        } catch (err) {
            console.error('Share video clip error:', err);
            Alert.alert('Share Failed', 'Something went wrong while sharing. Please try again.');
        }
    }, [seriesId]);

    const handleCopyLink = useCallback(async (episode: Episode) => {
        const url = buildEpisodeShareUrl(seriesId, episode.id);
        await copyLinkFallback(url);
    }, [seriesId]);

    const handleEpisodeShare = useCallback((episode: Episode) => {
        const options = ['Share Thumbnail', 'Share Video Clip', 'Copy Link', 'Cancel'];
        const cancelButtonIndex = 3;

        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                { options, cancelButtonIndex },
                (buttonIndex) => {
                    if (buttonIndex === 0) handleShareThumbnail(episode);
                    else if (buttonIndex === 1) handleShareVideoClip(episode);
                    else if (buttonIndex === 2) handleCopyLink(episode);
                },
            );
        } else {
            Alert.alert('Share Episode', 'How would you like to share?', [
                { text: 'Share Thumbnail', onPress: () => handleShareThumbnail(episode) },
                { text: 'Share Video Clip', onPress: () => handleShareVideoClip(episode) },
                { text: 'Copy Link', onPress: () => handleCopyLink(episode) },
                { text: 'Cancel', style: 'cancel' },
            ]);
        }
    }, [handleShareThumbnail, handleShareVideoClip, handleCopyLink]);

    return { handleEpisodeShare };
};
