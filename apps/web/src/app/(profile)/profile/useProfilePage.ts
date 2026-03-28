'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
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

  useEffect(() => {
    if (!authLoading && !userId) {
      router.replace('/sign-in');
    }
  }, [authLoading, userId, router]);

  return {
    userId,
    profile: profile ?? null,
    mySeries: mySeries ?? [],
    stripeStatus: stripeStatus ?? null,
    loading: authLoading || profileLoading || seriesLoading || stripeLoading,
  };
}
