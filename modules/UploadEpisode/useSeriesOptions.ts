import { seriesService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import type { SeriesDropdownOption } from './UploadEpisode.types';

export const useSeriesOptions = () => {
    const { userId } = useAuth();
    const [seriesOptions, setSeriesOptions] = useState<SeriesDropdownOption[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!userId) return;
        const fetchSeries = async () => {
            try {
                const series = await seriesService.getByOwnerId(userId);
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

    return { seriesOptions, isLoading, error };
};
