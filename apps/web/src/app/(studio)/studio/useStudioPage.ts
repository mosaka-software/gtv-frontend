'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import { seriesService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useSeriesByOwner } from '@/queries/useSeriesByOwner';

export type StatusFilter = 'all' | 'active' | 'draft' | 'not_active';

export function useStudioPage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const { data: mySeries, isLoading: seriesLoading } = useSeriesByOwner(userId);

  const displayQueries = useQueries({
    queries: (mySeries ?? []).map((s) => ({
      queryKey: ['series-display', s.id],
      queryFn: () => seriesService.getDisplay(s.id).catch(() => null),
      staleTime: 60_000,
    })),
  });

  const thumbnails = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    displayQueries.forEach((q, i) => {
      const series = mySeries?.[i];
      if (series && q.data?.cover_url) {
        map[String(series.id)] = q.data.cover_url;
      }
    });
    return map;
  }, [displayQueries, mySeries]);

  const filteredSeries = useMemo(() => {
    const all = mySeries ?? [];
    if (statusFilter === 'all') return all;
    return all.filter((s) => s.status === statusFilter);
  }, [mySeries, statusFilter]);

  useEffect(() => {
    if (!authLoading && !userId) {
      router.replace('/sign-in');
    }
  }, [authLoading, userId, router]);

  return {
    mySeries: mySeries ?? [],
    filteredSeries,
    statusFilter,
    setStatusFilter,
    thumbnails,
    loading: authLoading || seriesLoading,
  };
}
