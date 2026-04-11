import { useQuery } from '@tanstack/react-query';
import { seriesService } from '@guillotine/shared';
import type { Series, Episode } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useEpisodes } from '@/queries/useEpisodes';
import { parsePageConfig } from '@/components/contentManagement/types';
import type { PageConfig, SeriesTemplate } from '@/components/contentManagement/types';

export interface UseSeriesPageResult {
  displayEpisodes: Episode[];
  showSkeleton: boolean;
  coverUrl: string | null;
  similarSeries: Series[];
  pageConfig: PageConfig;
}

export function useSeriesPage(seriesId: number) {
  const { userId } = useAuthContext();
  const { data: episodes, isLoading } = useEpisodes(seriesId, userId);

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

  const pageConfig = parsePageConfig(
    display?.page_config ?? null,
    (display?.template as SeriesTemplate) ?? 'series',
  );

  return {
    displayEpisodes: episodes ?? [],
    showSkeleton: isLoading,
    coverUrl: display?.cover_url ?? null,
    similarSeries: allSeries?.filter((s) => s.id !== seriesId) ?? [],
    pageConfig,
  };
}
