'use client';

import { useState, useMemo } from 'react';
import { parseSeasons } from '@guillotine/shared';
import { SelectDropdown } from '@/components/shared/SelectDropdown';
import { useSeriesPageContext } from '../SeriesPageContext';
import { EpisodeList } from '../EpisodeList';

export function EpisodesWidget() {
  const { series, episodes } = useSeriesPageContext();
  const seasons = useMemo(() => parseSeasons(series.seasons), [series.seasons]);
  const isMultiSeason = seasons.length > 1;

  const [selectedSeason, setSelectedSeason] = useState<string>(() => seasons[0] ?? '');

  const visibleEpisodes = useMemo(
    () =>
      isMultiSeason
        ? episodes.filter((ep) => ep.season === selectedSeason)
        : episodes,
    [episodes, selectedSeason, isMultiSeason],
  );

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary shrink-0">
          Episodes
        </p>
        {isMultiSeason && (
          <SelectDropdown
            value={selectedSeason}
            options={seasons.map((s) => ({ label: s, value: s }))}
            onChange={setSelectedSeason}
            className="w-auto min-w-[140px]"
          />
        )}
      </div>

      <EpisodeList episodes={visibleEpisodes} seriesSlug={series.slug} />
    </div>
  );
}
