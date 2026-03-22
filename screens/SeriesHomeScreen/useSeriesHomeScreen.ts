import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as WebBrowser from 'expo-web-browser';
import ViewShot from 'react-native-view-shot';
import { episodeService, paymentService, seriesService, type Episode } from '@/services';
import { TEST_HLS_URL } from '@/components/shared/VideoPlayer';
import {
    useEpisodeShare,
    buildSeriesShareUrl,
    buildShareMessage,
    copyLinkFallback,
    shareWithMedia,
    shareTextOnly,
} from '@/components/SocialMedia';

interface UseSeriesHomeScreenOptions {
    seriesId: number;
    userId: string;
}

export const useSeriesHomeScreen = ({ seriesId, userId }: UseSeriesHomeScreenOptions) => {
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [creatorId, setCreatorId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [videoModalVisible, setVideoModalVisible] = useState(false);
    const [currentVideoUri, setCurrentVideoUri] = useState('');

    const shareCardRef = useRef<ViewShot>(null);

    // Episode share hook
    const {
        handleEpisodeShare: handleEpisodeShareFlow,
        episodeShareCardRef,
        shareCardThumbnail,
        shareCardTitle,
        shareCardSubtitle,
    } = useEpisodeShare(seriesId);

    // --- Data Fetching ---

    const fetchData = useCallback(async (showLoading = true) => {
        if (!userId) return;
        try {
            if (showLoading) setIsLoading(true);

            const allSeries = await seriesService.getAll();
            const matchedSeries = allSeries.find(s => s.id === seriesId);
            const ownerId = matchedSeries?.owner_id ?? '';
            if (matchedSeries) {
                setCreatorId(ownerId);
            }

            const episodesList = await episodeService.getEpisodesBySeriesId(
                seriesId,
                userId,
                true,
            );
            setEpisodes(episodesList);
        } catch (err) {
            console.error('Failed to fetch series data:', err);
            setError('Failed to load episodes');
        } finally {
            setIsLoading(false);
        }
    }, [seriesId, userId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const refetch = useCallback(() => fetchData(false), [fetchData]);

    // --- Playback ---

    const handlePlaySpotlight = useCallback(() => {
        setCurrentVideoUri(TEST_HLS_URL);
        setVideoModalVisible(true);
    }, []);

    const handleEpisodePress = useCallback(async (episodeId: number) => {
        try {
            const response = await episodeService.getEpisodePlaybackUri(episodeId);
            await Clipboard.setStringAsync(response.url);
            setCurrentVideoUri(response.url);
            setVideoModalVisible(true);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            Alert.alert('Error', `Failed to get playback URL: ${errorMessage}`);
        }
    }, []);

    const handleCloseVideoModal = useCallback(() => {
        setVideoModalVisible(false);
    }, []);

    // --- Purchase ---

    const handleBuyPress = useCallback(async (episode: Episode) => {
        try {
            const checkoutResponse = await paymentService.createCheckoutSession({
                customer_id: userId,
                creator_id: creatorId,
                series_id: seriesId,
                content_id: episode.id,
                content_type: 'episode',
                title: episode.title,
                price: episode.price!,
                currency: episode.currency,
            });

            const result = await WebBrowser.openAuthSessionAsync(
                checkoutResponse.checkout_url,
                'vertvest://checkout/success',
            );

            if (result.type === 'success') {
                Alert.alert('Purchase Complete', 'Your episode is now available to watch.');
            }
            refetch();
        } catch (err) {
            console.error('Checkout error:', err);
            Alert.alert('Error', 'Failed to start checkout. Please try again.');
        }
    }, [userId, creatorId, seriesId, refetch]);

    // --- Share ---

    const handleSeriesShare = useCallback(async (seriesTitle: string) => {
        const url = buildSeriesShareUrl(seriesId);
        const message = buildShareMessage(seriesTitle, url);

        try {
            // Try to capture the share card as an image
            if (shareCardRef.current?.capture) {
                const imageUri = await shareCardRef.current.capture();
                await shareWithMedia(imageUri, message);
            } else {
                // Fallback to text-only share
                await shareTextOnly(message, url);
            }
        } catch {
            // Final fallback: copy link
            await copyLinkFallback(url);
        }
    }, [seriesId]);

    const handleEpisodeShare = useCallback((episodeId: number) => {
        const episode = episodes.find(ep => ep.id === episodeId);
        if (episode) {
            handleEpisodeShareFlow(episode);
        }
    }, [episodes, handleEpisodeShareFlow]);

    // --- Derived State ---

    const spotlightEpisode = episodes.length > 0 ? episodes[0] : null;
    const isCreator = Boolean(userId && creatorId && userId === creatorId);
    const visibleEpisodes = isCreator
        ? episodes
        : episodes.filter(ep => !ep.hidden);

    return {
        // State
        visibleEpisodes,
        creatorId,
        isCreator,
        spotlightEpisode,
        isLoading,
        error,
        videoModalVisible,
        currentVideoUri,
        shareCardRef,

        // Episode share template state
        episodeShareCardRef,
        shareCardThumbnail,
        shareCardTitle,
        shareCardSubtitle,

        // Handlers
        handlePlaySpotlight,
        handleEpisodePress,
        handleBuyPress,
        handleCloseVideoModal,
        handleSeriesShare,
        handleEpisodeShare,
        refetch,
    };
};
