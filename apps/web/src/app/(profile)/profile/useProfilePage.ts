'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import { seriesService, whitelistService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useProfile } from '@/queries/useProfile';
import { useSeriesByOwner } from '@/queries/useSeriesByOwner';
import { useStripeStatus } from '@/queries/useStripeStatus';

export function useProfilePage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: mySeries, isLoading: seriesLoading } = useSeriesByOwner(userId);
  const { data: stripeStatus, isLoading: stripeLoading, refetch: refetchStripe } = useStripeStatus(userId);

  const [isWhitelisted, setIsWhitelisted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'not_active'>('all');

  useEffect(() => {
    if (!userId) return;
    whitelistService.check().then((r) => setIsWhitelisted(r.whitelisted)).catch(() => {});
  }, [userId]);

  // True while we're polling for Stripe status after returning from onboarding
  const [verifyingStripe, setVerifyingStripe] = useState(false);
  const pollingStarted = useRef(false);

  // Detect return from Stripe onboarding and poll until status is confirmed
  useEffect(() => {
    if (!userId) return;
    if (searchParams.get('stripe_return') !== '1') return;
    if (pollingStarted.current) return;
    pollingStarted.current = true;

    // Clean up the URL immediately so a refresh doesn't re-trigger this
    const url = new URL(window.location.href);
    url.searchParams.delete('stripe_return');
    window.history.replaceState({}, '', url.toString());

    setVerifyingStripe(true);
    console.log('[Stripe] Returned from onboarding — starting status poll');

    let attempts = 0;
    const maxAttempts = 6;

    const poll = async () => {
      attempts++;
      try {
        const result = await refetchStripe();
        const status = result.data;
        console.log(`[Stripe] Poll attempt ${attempts}/${maxAttempts}:`, status);

        if (status?.onboarding_complete) {
          console.log('[Stripe] Onboarding confirmed complete');
          setVerifyingStripe(false);
          return true; // done
        }
      } catch (err) {
        console.error(`[Stripe] Poll attempt ${attempts} failed:`, err);
      }
      return false;
    };

    // Poll immediately, then every 2s up to maxAttempts
    (async () => {
      for (let i = 0; i < maxAttempts; i++) {
        const done = await poll();
        if (done) break;
        if (i < maxAttempts - 1) {
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
      setVerifyingStripe(false);
    })();
  }, [userId, searchParams, refetchStripe]);

  const displayQueries = useQueries({
    queries: (mySeries ?? []).map((s) => ({
      queryKey: ['series-display', s.id],
      queryFn: () => seriesService.getDisplay(s.id).catch(() => null),
      staleTime: 60_000,
    })),
  });

  const filteredSeries = useMemo(() => {
    const all = mySeries ?? [];
    if (statusFilter === 'all') return all;
    return all.filter((s) => s.status === statusFilter);
  }, [mySeries, statusFilter]);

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
    filteredSeries,
    statusFilter,
    setStatusFilter,
    thumbnails,
    stripeStatus: stripeStatus ?? null,
    verifyingStripe,
    isWhitelisted,
    loading: authLoading || profileLoading || seriesLoading || stripeLoading,
  };
}
