'use client';

import { useQuery } from '@tanstack/react-query';
import { episodeService } from '@guillotine/shared';
import type { Episode } from '@guillotine/shared';

export function useEpisodes(seriesId: number, userId: string | null) {
    return useQuery<Episode[]>({
        queryKey: ['episodes', seriesId, userId],
        queryFn: () => episodeService.getEpisodesBySeriesId(seriesId, userId, false),
        enabled: !!seriesId,
    });
}

export function useEpisode(episodeId: number, userId: string | null) {
    // userId is included in the queryKey so cached responses are scoped to the
    // authed user. Without it, sign-out → sign-in as a different user would
    // briefly serve the previous user's has_access from cache.
    return useQuery<Episode>({
        queryKey: ['episode', episodeId, userId],
        queryFn: () => episodeService.getById(episodeId),
        enabled: !!episodeId,
    });
}
