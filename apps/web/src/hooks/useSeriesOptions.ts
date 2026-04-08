'use client';

import { useCallback, useMemo } from 'react';
import { useSeriesByOwner } from '@/queries/useSeriesByOwner';
import { useAuthContext } from '@/providers/AuthProvider';
import { seriesService, parseSeasons } from '@guillotine/shared';
import { useQueryClient } from '@tanstack/react-query';

export interface DropdownOption {
    label: string;
    value: string;
}

export function useSeriesOptions() {
    const { userId } = useAuthContext();
    const queryClient = useQueryClient();
    const { data: seriesList, isLoading, error } = useSeriesByOwner(userId);

    const seriesOptions: DropdownOption[] = useMemo(
        () => (seriesList ?? []).map((s) => ({ label: s.title, value: String(s.id) })),
        [seriesList],
    );

    const getSeasonOptions = useCallback(
        (seriesId: string): DropdownOption[] => {
            const series = (seriesList ?? []).find((s) => String(s.id) === seriesId);
            if (!series?.seasons) return [];
            const seasons = parseSeasons(series.seasons);
            return seasons.map((s) => ({ label: s, value: s }));
        },
        [seriesList],
    );

    const addSeason = useCallback(
        async (seriesId: string, seasonName: string) => {
            const series = (seriesList ?? []).find((s) => String(s.id) === seriesId);
            const existingSeasons = series?.seasons ? parseSeasons(series.seasons) : [];
            const updatedSeasons = [...existingSeasons, seasonName];
            const seasonsJson = JSON.stringify(updatedSeasons);

            await seriesService.update(Number(seriesId), { seasons: seasonsJson });
            queryClient.invalidateQueries({ queryKey: ['series', 'owner', userId] });
        },
        [seriesList, userId, queryClient],
    );

    const getSeriesSlug = useCallback(
        (seriesId: string): string | undefined => {
            return (seriesList ?? []).find((s) => String(s.id) === seriesId)?.slug;
        },
        [seriesList],
    );

    return {
        seriesOptions,
        getSeasonOptions,
        getSeriesSlug,
        addSeason,
        isLoading,
        error: error ? 'Failed to load series' : null,
    };
}
