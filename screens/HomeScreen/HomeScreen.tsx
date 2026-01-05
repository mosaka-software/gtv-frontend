import React from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import FloatingTabHeader from '@/components/appHeader/floatingTabHeader';
import GalleryRow from '@/components/home/GalleryRow/GalleryRow';
import SpotlightCard from '@/components/home/SpotlightCard/SpotlightCard';
import type { GalleryItem } from '@/components/home/GalleryRow/GalleryRow.types';

import { makeStyles } from './HomeScreen.styles';
import { useHomeScreen } from './useHomeScreen';

const HomeScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const {
        activeTab,
        setActiveTab,
        spotlightContent,
        seriesItems,
        movieItems,
    } = useHomeScreen();

    const handleItemWatchPress = (item: GalleryItem) => {
        const params = new URLSearchParams({
            title: item.title,
            description: `Watch ${item.title}`,
        });
        router.push(`/series/${item.id}?${params.toString()}` as Href);
    };

    const handleSpotlightWatch = () => {
        const params = new URLSearchParams({
            title: spotlightContent.title,
            description: spotlightContent.description || '',
        });
        router.push(`/series/spotlight?${params.toString()}` as Href);
    };

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 80 }}
            style={styles.homeContainer}
        >
            <SpotlightCard data={spotlightContent} onWatch={handleSpotlightWatch} />
            <View style={styles.floatingHeaderContainer}>
                <FloatingTabHeader activeTab={activeTab} setActiveTab={setActiveTab} />
            </View>
            <View style={styles.gallerySection}>
                <GalleryRow
                    title="Top 10 Series Today"
                    items={seriesItems}
                    onItemWatchPress={handleItemWatchPress}
                />
            </View>
            <View style={styles.gallerySection}>
                <GalleryRow
                    title="Top 10 Movies Today"
                    items={movieItems}
                    onItemWatchPress={handleItemWatchPress}
                />
            </View>
        </ScrollView>
    );
};

export default HomeScreen;
