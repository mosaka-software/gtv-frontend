import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { seriesService, type Series } from '@/services';
import type { GalleryItem } from '@/components/home/GalleryRow/GalleryRow.types';
import type { SpotlightCardData } from '@/components/home/SpotlightCard/SpotlightCard.types';
import { mockGalleryItemsMovies } from '@/data/mockContentData';

type TabType = 'Home' | 'Discovery' | 'Portfolio';

// Hardcoded thumbnails since backend doesn't have them yet
const PLACEHOLDER_THUMBNAILS = [
    'https://picsum.photos/id/1025/480/720',
    'https://picsum.photos/id/1035/480/720',
    'https://picsum.photos/id/1040/480/720',
    'https://picsum.photos/id/1045/480/720',
    'https://picsum.photos/id/1050/480/720',
    'https://picsum.photos/id/1055/480/720',
    'https://picsum.photos/id/1060/480/720',
];

const SPOTLIGHT_THUMBNAIL = 'https://picsum.photos/id/1018/1024/576';

export const useHomeScreen = () => {
    const [activeTab, setActiveTab] = useState<TabType>('Home');
    const [series, setSeries] = useState<Series[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            const fetchSeries = async () => {
                try {
                    const seriesList = await seriesService.getAll();
                    const sorted = seriesList.sort(
                        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                    );
                    setSeries(sorted);
                } catch (error) {
                    console.error('Failed to fetch series:', error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchSeries();
        }, [])
    );

    // Most recent series for spotlight
    const spotlightSeries = series[0];
    const spotlightContent: SpotlightCardData = spotlightSeries
        ? {
              imageUri: SPOTLIGHT_THUMBNAIL,
              title: spotlightSeries.title,
              subtitle: `Series ID: ${spotlightSeries.id}`,
              meta: `Created ${new Date(spotlightSeries.created_at).toLocaleDateString()}`,
              description: spotlightSeries.description,
          }
        : {
              imageUri: SPOTLIGHT_THUMBNAIL,
              title: 'No Series Yet',
              description: 'Create your first series to see it here.',
          };

    // Map series to gallery items (skip the first one used for spotlight)
    const seriesItems: GalleryItem[] = series.slice(1).map((s, index) => ({
        id: String(s.id),
        title: s.title,
        thumbnailUri: PLACEHOLDER_THUMBNAILS[index % PLACEHOLDER_THUMBNAILS.length],
        price: Math.random() * 100, // Mock price for now
        percentChange: Math.round((Math.random() - 0.5) * 20 * 100) / 100, // Mock percent change
    }));

    // Keep mock movies for now
    const movieItems = mockGalleryItemsMovies;

    return {
        // State
        activeTab,
        setActiveTab,
        isLoading,

        // Data
        spotlightContent,
        spotlightSeriesId: spotlightSeries?.id ?? null,
        seriesItems,
        movieItems,
    };
};
