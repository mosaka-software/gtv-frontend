'use client';

import { useSeriesPageContext } from '../SeriesPageContext';
import { EpisodeList } from '../EpisodeList';

export function EpisodesWidget() {
  const { series, episodes } = useSeriesPageContext();

  return (
    <div className="flex flex-col gap-3 h-full">
      <p className="text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary">
        Episodes
      </p>
      <EpisodeList episodes={episodes} seriesSlug={series.slug} />
    </div>
  );
}
