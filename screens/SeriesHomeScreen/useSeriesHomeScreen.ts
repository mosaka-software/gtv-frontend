import { useEffect, useState } from 'react';
import { episodeService, type Episode } from '@/services';

interface UseSeriesHomeScreenOptions {
    seriesId: number;
}

export const useSeriesHomeScreen = ({ seriesId }: UseSeriesHomeScreenOptions) => {
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEpisodes = async () => {
            try {
                setIsLoading(true);
                const episodesList = await episodeService.getEpisodesBySeriesId(seriesId);
                setEpisodes(episodesList);
            } catch (err) {
                console.error('Failed to fetch episodes:', err);
                setError('Failed to load episodes');
            } finally {
                setIsLoading(false);
            }
        };

        fetchEpisodes();
    }, [seriesId]);

    const spotlightEpisode = episodes.length > 0 ? episodes[0] : null;

    const handlePlaySpotlight = () => {
        if (spotlightEpisode) {
            console.log('Play spotlight episode:', spotlightEpisode.id);
            // TODO: Navigate to video player
        }
    };

    const handleEpisodePress = (episodeId: number) => {
        console.log('Episode pressed:', episodeId);
        // TODO: Navigate to episode detail or video player
    };

    return {
        episodes,
        spotlightEpisode,
        isLoading,
        error,
        handlePlaySpotlight,
        handleEpisodePress,
    };
};
