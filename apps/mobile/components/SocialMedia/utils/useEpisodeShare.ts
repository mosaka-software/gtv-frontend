import { useCallback, useRef, useState } from 'react';
import { ActionSheetIOS, Alert, Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import ViewShot from 'react-native-view-shot';
import type { Episode } from '@/services/episode/episode.service';
import {
    buildEpisodeShareUrl,
    buildShareMessage,
    copyLinkFallback,
    shareWithMedia,
} from './share';

const MAX_VIDEO_DURATION_SECONDS = 30;

export const useEpisodeShare = (seriesId: number) => {
    const episodeShareCardRef = useRef<ViewShot>(null);
    const [shareCardThumbnail, setShareCardThumbnail] = useState<string | null>(null);
    const [shareCardTitle, setShareCardTitle] = useState('');
    const [shareCardSubtitle, setShareCardSubtitle] = useState('');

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

            // Set the picked image + episode info on the offscreen template card
            setShareCardThumbnail(asset.uri);
            setShareCardTitle(episode.title);
            setShareCardSubtitle(episode.description);

            // Wait for the template card to render with the new image
            await new Promise<void>(resolve => requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
            ));

            if (episodeShareCardRef.current?.capture) {
                const imageUri = await episodeShareCardRef.current.capture();
                await shareWithMedia(imageUri, message);
            }
        } catch (err) {
            console.error('Share thumbnail error:', err);
            Alert.alert('Share Failed', 'Something went wrong while sharing. Please try again.');
        }
    }, [seriesId]);

    const handleShareVideoClip = useCallback(async (episode: Episode) => {
        try {
            const url = buildEpisodeShareUrl(seriesId, episode.id);
            const message = buildShareMessage(episode.title, url);

            // Copy the link first, then show an alert so the user knows before they share
            await Clipboard.setStringAsync(url);

            await new Promise<boolean>(resolve => {
                Alert.alert(
                    'Link Copied!',
                    'Your episode link is in your clipboard. Paste it with your post!',
                    [
                        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
                        { text: 'Continue to Share', onPress: () => resolve(true) },
                    ],
                );
            }).then(async (shouldContinue) => {
                if (!shouldContinue) return;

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
            });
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

    return {
        handleEpisodeShare,
        episodeShareCardRef,
        shareCardThumbnail,
        shareCardTitle,
        shareCardSubtitle,
    };
};
