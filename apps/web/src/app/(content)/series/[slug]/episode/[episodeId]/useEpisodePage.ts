import { useState, useEffect } from 'react';
import type { Episode, Series } from '@guillotine/shared';
import { episodeService, analyticsService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { getSeriesGradient } from '@/lib/seriesGradient';

export function useEpisodePage(episode: Episode, series: Series | null) {
    const { userId } = useAuthContext();
    const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
    const [urlLoading, setUrlLoading] = useState(false);
    const [urlError, setUrlError] = useState(false);
    const gradient = series ? getSeriesGradient(series.title) : null;
    const canPlay = episode.has_access && episode.released;

    useEffect(() => {
        if (canPlay && userId) {
            setUrlLoading(true);
            setUrlError(false);
            analyticsService.track('episode_play', { episode_id: episode.id, series_id: series?.id }, userId);
            episodeService
                .getEpisodePlaybackUri(episode.id)
                .then((res) => setPlaybackUrl(res.url))
                .catch(() => setUrlError(true))
                .finally(() => setUrlLoading(false));
        }
    }, [canPlay, userId, episode.id]);

    return { userId, playbackUrl, urlLoading, urlError, gradient, canPlay };
}
