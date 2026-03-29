'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/providers/AuthProvider';
import { useSeriesByOwner } from '@/queries/useSeriesByOwner';

export function useStudioPage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const router = useRouter();

  const { data: mySeries, isLoading: seriesLoading } = useSeriesByOwner(userId);

  useEffect(() => {
    if (!authLoading && !userId) {
      router.replace('/sign-in');
    }
  }, [authLoading, userId, router]);

  return {
    mySeries: mySeries ?? [],
    loading: authLoading || seriesLoading,
  };
}
