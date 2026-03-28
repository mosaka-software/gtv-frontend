import { seriesService, parseSeasons } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { useCallback, useEffect, useState } from 'react';
import type { SeriesDropdownOption } from './UploadEpisode.types';
import type { Series } from '@/services';

export const useSeriesOptions = () => {
    const { userId } = useAuth();
    const [seriesOptions, setSeriesOptions] = useState<SeriesDropdownOption[]>([]);
    const [seriesList, setSeriesList] = useState<Series[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!userId) return;
        const fetchSeries = async () => {
            try {
                const series = await seriesService.getByOwnerId(userId);
                setSeriesList(series);
                const options = series.map((s) => ({
                    label: s.title,
                    value: String(s.id),
                }));
                setSeriesOptions(options);
            } catch (err) {
                console.error('Failed to fetch series:', err);
                setError('Failed to load series');
            } finally {
                setIsLoading(false);
            }
        };
        fetchSeries();
    }, [userId]);

    const getSeasonOptions = useCallback((seriesId: string): SeriesDropdownOption[] => {
        const series = seriesList.find((s) => String(s.id) === seriesId);
        if (!series?.seasons) return [];
        const seasons = parseSeasons(series.seasons);
        return seasons.map((s) => ({ label: s, value: s }));
    }, [seriesList]);

    const addSeason = useCallback(async (seriesId: string, seasonName: string) => {
        const series = seriesList.find((s) => String(s.id) === seriesId);
        const existingSeasons = series?.seasons ? parseSeasons(series.seasons) : [];
        const updatedSeasons = [...existingSeasons, seasonName];
        const seasonsJson = JSON.stringify(updatedSeasons);

        const updatedSeries = await seriesService.update(Number(seriesId), { seasons: seasonsJson });

        // Update local state so the dropdown reflects the new season immediately
        setSeriesList((prev) =>
            prev.map((s) => (String(s.id) === seriesId ? { ...s, seasons: updatedSeries.seasons } : s)),
        );
    }, [seriesList]);

    return { seriesOptions, getSeasonOptions, addSeason, isLoading, error };
};
