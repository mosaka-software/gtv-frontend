'use client';

import { useQuery } from '@tanstack/react-query';
import { seriesService } from '@guillotine/shared';
import type { Series } from '@guillotine/shared';

export function useSeriesByOwner(ownerId: string | null) {
    return useQuery<Series[]>({
        queryKey: ['series', 'owner', ownerId],
        queryFn: () => seriesService.getByOwnerId(ownerId!),
        enabled: !!ownerId,
    });
}
