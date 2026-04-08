'use client';

import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import type { Series } from '@guillotine/shared';
import type { ManagedEpisode, PageConfig, SeriesTemplate } from './types';

export interface SeriesManagerContextValue {
  series: Series;
  setSeries: Dispatch<SetStateAction<Series>>;
  episodes: ManagedEpisode[];
  setEpisodes: Dispatch<SetStateAction<ManagedEpisode[]>>;
  coverUrl: string | null;
  setCoverUrl: Dispatch<SetStateAction<string | null>>;
  pageConfig: PageConfig;
  setPageConfig: Dispatch<SetStateAction<PageConfig>>;
  template: SeriesTemplate;
  setTemplate: Dispatch<SetStateAction<SeriesTemplate>>;
}

const SeriesManagerContext = createContext<SeriesManagerContextValue | null>(null);

export function useSeriesManagerContext(): SeriesManagerContextValue {
  const ctx = useContext(SeriesManagerContext);
  if (!ctx) throw new Error('useSeriesManagerContext must be used within SeriesManager');
  return ctx;
}

export { SeriesManagerContext };
