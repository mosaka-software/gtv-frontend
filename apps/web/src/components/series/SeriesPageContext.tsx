'use client';

import { createContext, useContext } from 'react';
import type { Series, Episode } from '@guillotine/shared';
import type { SeriesTemplate } from '@/components/contentManagement/types';

export interface PendingUpload {
  title: string;
}

export interface SeriesPageContextValue {
  series: Series;
  episodes: Episode[];
  coverUrl: string | null;
  similarSeries: Series[];
  similarThumbnails: Record<string, string>;
  pendingUpload: PendingUpload | null;
  template: SeriesTemplate;
}

const SeriesPageContext = createContext<SeriesPageContextValue | null>(null);

export function SeriesPageProvider({
  value,
  children,
}: {
  value: SeriesPageContextValue;
  children: React.ReactNode;
}) {
  return (
    <SeriesPageContext.Provider value={value}>
      {children}
    </SeriesPageContext.Provider>
  );
}

export function useSeriesPageContext(): SeriesPageContextValue {
  const ctx = useContext(SeriesPageContext);
  if (!ctx) throw new Error('useSeriesPageContext must be used inside SeriesPageProvider');
  return ctx;
}
