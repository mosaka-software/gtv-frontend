'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import { seriesService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useProfile } from '@/queries/useProfile';
import { useSeriesByOwner } from '@/queries/useSeriesByOwner';
import { useStripeStatus } from '@/queries/useStripeStatus';

export function useProfilePage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const router = useRouter();

  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: mySeries, isLoading: seriesLoading } = useSeriesByOwner(userId);
  const { data: stripeStatus, isLoading: stripeLoading } = useStripeStatus(userId);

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

  useEffect(() => {
    if (!authLoading && !userId) {
      router.replace('/sign-in');
    }
  }, [authLoading, userId, router]);

  return {
    userId,
    profile: profile ?? null,
    mySeries: mySeries ?? [],
    thumbnails,
    stripeStatus: stripeStatus ?? null,
    loading: authLoading || profileLoading || seriesLoading || stripeLoading,
  };
}
