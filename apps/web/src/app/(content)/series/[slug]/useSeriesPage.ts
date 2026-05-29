import { useMemo, useState, useEffect } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import { seriesService, analyticsService, profileService } from '@guillotine/shared';
import type { Series, Episode, PublicProfile } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useEpisodes } from '@/queries/useEpisodes';
import { parsePageConfig } from '@/components/contentManagement/types';
import type { PageConfig, SeriesTemplate } from '@/components/contentManagement/types';

export interface PendingUpload {
  title: string;
}

export interface UseSeriesPageResult {
  displayEpisodes: Episode[];
  showSkeleton: boolean;
  coverUrl: string | null;
  similarSeries: Series[];
  similarThumbnails: Record<string, string>;
  pageConfig: PageConfig;
  template: SeriesTemplate;
  pendingUpload: PendingUpload | null;
  creatorProfile: PublicProfile | null;
}

export function useSeriesPage(seriesId: number, seriesTitle?: string, ownerId?: string) {
  const { userId } = useAuthContext();
  const { data: episodes, isLoading } = useEpisodes(seriesId, userId);

  useEffect(() => {
    // series_view is the legacy event used by existing reporting; series_page_viewed
    // matches the new funnel name (top of the viewer funnel). Fire both so historical
    // continuity AND the Funnels tab on /dashboard both stay populated.
    const props = { series_id: seriesId, series_title: seriesTitle ?? '' };
    analyticsService.track('series_view', props, userId);
    analyticsService.track('series_page_viewed', props, userId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seriesId]);

  const pendingKey = `pending_upload_${seriesId}`;
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = sessionStorage.getItem(pendingKey);
      return stored ? (JSON.parse(stored) as PendingUpload) : null;
    } catch {
      return null;
    }
  });

  // Clear the placeholder once the episode appears in the fetched list
  useEffect(() => {
    if (!pendingUpload || !episodes) return;
    if (episodes.some((ep) => ep.title === pendingUpload.title)) {
      try { sessionStorage.removeItem(pendingKey); } catch { /* no-op */ }
      setPendingUpload(null);
    }
  }, [episodes, pendingUpload, pendingKey]);

  const { data: display } = useQuery({
    queryKey: ['series-display', seriesId],
    queryFn: () => seriesService.getDisplay(seriesId),
    staleTime: 60_000,
  });

  const { data: allSeries } = useQuery({
    queryKey: ['series'],
    queryFn: () => seriesService.getAll(),
    staleTime: 60_000,
  });

  const similarSeries = useMemo(
    () => allSeries?.filter((s) => s.id !== seriesId) ?? [],
    [allSeries, seriesId],
  );

  const similarDisplayQueries = useQueries({
    queries: similarSeries.map((s) => ({
      queryKey: ['series-display', s.id],
      queryFn: () => seriesService.getDisplay(s.id).catch(() => null),
      staleTime: 60_000,
    })),
  });

  const similarThumbnails = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    similarDisplayQueries.forEach((q, i) => {
      const series = similarSeries[i];
      if (series && q.data?.cover_url) {
        map[String(series.id)] = q.data.cover_url;
      }
    });
    return map;
  }, [similarDisplayQueries, similarSeries]);

  const template: SeriesTemplate = (display?.template as SeriesTemplate) ?? 'series';
  const pageConfig = parsePageConfig(display?.page_config ?? null, template);

  const { data: creatorProfile } = useQuery<PublicProfile | null>({
    queryKey: ['creator-profile', ownerId],
    queryFn: () => (ownerId ? profileService.getPublicByOwner(ownerId) : Promise.resolve(null)),
    staleTime: 120_000,
    enabled: !!ownerId,
  });

  return {
    displayEpisodes: episodes ?? [],
    showSkeleton: isLoading,
    coverUrl: display?.cover_url ?? null,
    similarSeries,
    similarThumbnails,
    pageConfig,
    template,
    pendingUpload,
    creatorProfile: creatorProfile ?? null,
  };
}
