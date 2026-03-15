import { useCallback, useEffect, useState } from 'react';
import { episodeService, seriesService, type Episode } from '@/services';
// import { MOCK_EPISODES } from '@/data/mockEpisodes';

// Set to true to use mock data instead of the backend
// const USE_MOCK_DATA = true;

interface UseSeriesHomeScreenOptions {
    seriesId: number;
    userId: string;
}

export const useSeriesHomeScreen = ({ seriesId, userId }: UseSeriesHomeScreenOptions) => {
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [creatorId, setCreatorId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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

            // Always fetch with include_hidden so creator sees all episodes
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

    const spotlightEpisode = episodes.length > 0 ? episodes[0] : null;

    const isCreator = Boolean(userId && creatorId && userId === creatorId);

    return {
        episodes,
        creatorId,
        isCreator,
        spotlightEpisode,
        isLoading,
        error,
        refetch,
    };
};
