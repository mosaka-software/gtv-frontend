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

    // Top-of-funnel: every page mount, regardless of access. Distinct from
    // episode_play (legacy) and episode_stream_started (fired by the player
    // when bytes actually start).
    useEffect(() => {
        analyticsService.track(
            'episode_page_viewed',
            {
                episode_id: episode.id,
                series_id: series?.id,
                has_access: !!episode.has_access,
                released: !!episode.released,
                price: episode.price,
            },
            userId,
        );
    }, [episode.id, series?.id, episode.has_access, episode.released, episode.price, userId]);

    useEffect(() => {
        if (canPlay && userId) {
            setUrlLoading(true);
            setUrlError(false);
            analyticsService.track('episode_play', { episode_id: episode.id, series_id: series?.id }, userId);
            episodeService
                .getEpisodePlaybackUri(episode.id)
                .then((res) => setPlaybackUrl(res.url))
                .catch((err) => {
                    setUrlError(true);
                    analyticsService.trackError(
                        'episode_playback_url_failed',
                        err instanceof Error ? err.message : String(err),
                        {
                            endpoint: 'episodeService.getEpisodePlaybackUri',
                            userId,
                            stack: err instanceof Error ? err.stack : undefined,
                        },
                    );
                })
                .finally(() => setUrlLoading(false));
        }
    }, [canPlay, userId, episode.id, series?.id]);

    return { userId, playbackUrl, urlLoading, urlError, gradient, canPlay };
}
