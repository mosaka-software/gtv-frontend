'use client';

import { useQuery } from '@tanstack/react-query';
import { seriesService } from '@guillotine/shared';
import type { Series } from '@guillotine/shared';

export function useAllSeries(options?: { enabled?: boolean }) {
    return useQuery<Series[]>({
        queryKey: ['series'],
        queryFn: () => seriesService.getAll(),
        enabled: options?.enabled ?? true,
    });
}

export function useSeries(id: string) {
    return useQuery<Series>({
        queryKey: ['series', id],
        queryFn: () => seriesService.getById(id),
        enabled: !!id,
    });
}
