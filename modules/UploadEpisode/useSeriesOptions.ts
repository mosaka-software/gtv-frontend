import { useEffect, useState } from 'react';
import { seriesService } from '@/services';
import type { SeriesDropdownOption } from './UploadEpisode.types';

const MOCK_OWNER_ID = 123; // TODO: Replace with actual user ID

export const useSeriesOptions = () => {
    const [seriesOptions, setSeriesOptions] = useState<SeriesDropdownOption[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSeries = async () => {
            try {
                const series = await seriesService.getByOwnerId(MOCK_OWNER_ID);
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
    }, []);

    return { seriesOptions, isLoading, error };
};
