'use client';

import { useState, useEffect, type Dispatch, type SetStateAction } from 'react';
import { seriesService, episodeService } from '@guillotine/shared';
import type { Series } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import type { ManagedEpisode, TabId, PageConfig, SeriesTemplate } from '../types';
import { parsePageConfig } from '../types';

export interface UseSeriesManagerResult {
  series: Series | null;
  setSeries: Dispatch<SetStateAction<Series>>;
  episodes: ManagedEpisode[];
  setEpisodes: Dispatch<SetStateAction<ManagedEpisode[]>>;
  coverUrl: string | null;
  setCoverUrl: Dispatch<SetStateAction<string | null>>;
  pageConfig: PageConfig;
  setPageConfig: Dispatch<SetStateAction<PageConfig>>;
  template: SeriesTemplate;
  setTemplate: Dispatch<SetStateAction<SeriesTemplate>>;
  activeTab: TabId;
  setActiveTab: Dispatch<SetStateAction<TabId>>;
  loading: boolean;
  error: string | null;
}

export function useSeriesManager(seriesId: number): UseSeriesManagerResult {
  const { userId } = useAuthContext();

  const [series, setSeries] = useState<Series | null>(null);
  const [episodes, setEpisodes] = useState<ManagedEpisode[]>([]);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [pageConfig, setPageConfig] = useState<PageConfig>(() => parsePageConfig(null));
  const [template, setTemplate] = useState<SeriesTemplate>('series');
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [seriesData, episodesData, displayData] = await Promise.all([
          seriesService.getById(seriesId),
          episodeService.getEpisodesBySeriesId(seriesId, userId!, true),
          seriesService.getDisplay(seriesId).catch(() => null),
        ]);

        if (cancelled) return;

        setSeries(seriesData);
        setEpisodes(
          (episodesData as ManagedEpisode[]).sort(
            (a, b) => (a.rank ?? 0) - (b.rank ?? 0),
          ),
        );
        setCoverUrl(displayData?.cover_url ?? null);

        const tmpl = (displayData?.template ?? 'series') as SeriesTemplate;
        setTemplate(tmpl);
        setPageConfig(parsePageConfig(displayData?.page_config ?? null, tmpl));
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load series');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [seriesId, userId]);

  return {
    series,
    setSeries: setSeries as Dispatch<SetStateAction<Series>>,
    episodes,
    setEpisodes,
    coverUrl,
    setCoverUrl,
    pageConfig,
    setPageConfig,
    template,
    setTemplate,
    activeTab,
    setActiveTab,
    loading,
    error,
  };
}
