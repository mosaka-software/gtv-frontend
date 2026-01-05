import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import SeriesHomeScreen from '@/screens/SeriesHomeScreen';

export default function SeriesRoute() {
    const { id, title, description } = useLocalSearchParams<{
        id: string;
        title: string;
        description?: string;
    }>();

    return (
        <SeriesHomeScreen
            seriesId={Number(id) || 0}
            seriesTitle={title || 'Untitled Series'}
            seriesDescription={description || ''}
        />
    );
}
