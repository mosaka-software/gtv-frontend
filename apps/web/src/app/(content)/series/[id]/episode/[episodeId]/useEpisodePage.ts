import { useState, useEffect } from 'react';
import type { Episode, Series } from '@guillotine/shared';
import { episodeService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { getSeriesGradient } from '@/lib/seriesGradient';

export function useEpisodePage(episode: Episode, series: Series | null) {
    const { userId } = useAuthContext();
    const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
    const gradient = series ? getSeriesGradient(series.title) : null;
    const canPlay = episode.has_access && episode.released;

    useEffect(() => {
        if (canPlay && userId) {
            episodeService
                .getEpisodePlaybackUri(episode.id)
                .then((res) => setPlaybackUrl(res.url))
                .catch(() => {});
        }
    }, [canPlay, userId, episode.id]);

    return { userId, playbackUrl, gradient, canPlay };
}
