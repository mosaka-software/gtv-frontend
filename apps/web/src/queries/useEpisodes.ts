'use client';

import { useQuery } from '@tanstack/react-query';
import { episodeService } from '@guillotine/shared';
import type { Episode } from '@guillotine/shared';

export function useEpisodes(seriesId: number, userId: string | null) {
    return useQuery<Episode[]>({
        queryKey: ['episodes', seriesId, userId],
        queryFn: () => episodeService.getEpisodesBySeriesId(seriesId, userId!, false),
        enabled: !!userId && !!seriesId,
    });
}

export function useEpisode(episodeId: number) {
    return useQuery<Episode>({
        queryKey: ['episode', episodeId],
        queryFn: () => episodeService.getById(episodeId),
        enabled: !!episodeId,
    });
}
