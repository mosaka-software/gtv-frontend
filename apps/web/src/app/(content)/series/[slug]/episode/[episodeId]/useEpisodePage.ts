import { useState, useEffect, useCallback } from 'react';
import type { Episode, Series } from '@guillotine/shared';
import { episodeService, analyticsService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useEpisode } from '@/queries/useEpisodes';
import { getSeriesGradient } from '@/lib/seriesGradient';

export function useEpisodePage(episode: Episode, series: Series | null) {
    const { userId, isLoading: authLoading } = useAuthContext();
    const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
    const [urlLoading, setUrlLoading] = useState(false);
    const [urlError, setUrlError] = useState(false);
    const gradient = series ? getSeriesGradient(series.title) : null;

    // The server-rendered ``episode.has_access`` is always null/undefined
    // because page.tsx fetches /episode/{id} from a server component, where
    // there's no auth cookie to forward (Supabase is configured for
    // localStorage-only sessions, not SSR). Refetch client-side with auth so
    // ``has_access`` is computed against the actual user. react-query handles
    // caching, dedup, and refresh on revisit.
    //
    // (Long-term, switching Supabase to cookie-based sessions via @supabase/ssr
    // would eliminate this client refetch — the server could forward the cookie
    // and render with the correct access state on first paint. Tracked as task
    // #17: "Migrate to Supabase SSR (cookie-based sessions)".)
    const { data: liveEpisode, isLoading: episodeLoading } = useEpisode(episode.id, userId);

    const hasAccess = !!liveEpisode?.has_access;
    // ``accessChecked`` flips true once the user's access state is known:
    //   - unauthenticated → immediately (no auth means no access)
    //   - authenticated → after the useEpisode query resolves
    const accessChecked = !authLoading && (!userId || !episodeLoading);

    const canPlay = hasAccess && episode.released;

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

    // Re-fetch a fresh signed URL on demand (used by the player when the CDN
    // token expires mid-stream). Deliberately does NOT call setPlaybackUrl —
    // updating state would change ``src`` and re-run the player's setup effect,
    // restarting from 0; instead the player reloads in place and keeps position.
    const fetchPlaybackUrl = useCallback(async (): Promise<string | null> => {
        try {
            const res = await episodeService.getEpisodePlaybackUri(episode.id);
            return res.url;
        } catch (err) {
            analyticsService.trackError(
                'episode_playback_url_failed',
                err instanceof Error ? err.message : String(err),
                {
                    endpoint: 'episodeService.getEpisodePlaybackUri (token_refresh)',
                    userId,
                    stack: err instanceof Error ? err.stack : undefined,
                },
            );
            return null;
        }
    }, [episode.id, userId]);

    return { userId, playbackUrl, urlLoading, urlError, gradient, canPlay, hasAccess, accessChecked, fetchPlaybackUrl };
}
