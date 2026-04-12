'use client';

import { useSeriesPageContext } from '../SeriesPageContext';
import { SeriesCard } from '@/components/home/SeriesCard';

export function SimilarWidget() {
  const { similarSeries, similarThumbnails } = useSeriesPageContext();

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary">
        Similar
      </p>
      {similarSeries.length === 0 ? (
        <p className="text-sm text-guillotine-text-secondary py-4">No similar titles yet.</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
          {similarSeries.map((s) => (
            <SeriesCard key={s.id} series={s} variant="poster" thumbnailUrl={similarThumbnails[String(s.id)]} />
          ))}
        </div>
      )}
    </div>
  );
}
