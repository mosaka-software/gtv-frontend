import { useCallback, useEffect, useState } from 'react';
import { episodeService, type Episode } from '@/services';
import { MOCK_EPISODES } from '@/data/mockEpisodes';

// Set to false when the backend returns price/currency/has_watch_access on episodes
const USE_MOCK_DATA = true;

interface UseSeriesHomeScreenOptions {
    seriesId: number;
}

export const useSeriesHomeScreen = ({ seriesId }: UseSeriesHomeScreenOptions) => {
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEpisodes = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) setIsLoading(true);

            if (USE_MOCK_DATA) {
                setEpisodes(MOCK_EPISODES.filter(ep => ep.series_id === seriesId));
                return;
            }

            const episodesList = await episodeService.getEpisodesBySeriesId(seriesId);
            setEpisodes(episodesList);
        } catch (err) {
            console.error('Failed to fetch episodes:', err);
            setError('Failed to load episodes');
        } finally {
            setIsLoading(false);
        }
    }, [seriesId]);

    useEffect(() => {
        fetchEpisodes();
    }, [fetchEpisodes]);

    const refetch = useCallback(() => fetchEpisodes(false), [fetchEpisodes]);

    const spotlightEpisode = episodes.length > 0 ? episodes[0] : null;

    return {
        episodes,
        spotlightEpisode,
        isLoading,
        error,
        refetch,
    };
};
