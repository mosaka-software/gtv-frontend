import React from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
        isLoading,
        spotlightContent,
        spotlightSeriesId,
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
        if (!spotlightSeriesId) return;
        const params = new URLSearchParams({
            title: spotlightContent.title,
            description: spotlightContent.description || '',
        });
        router.push(`/series/${spotlightSeriesId}?${params.toString()}` as Href);
    };

    if (isLoading) {
        return (
            <View style={[styles.homeContainer, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#fff" />
            </View>
        );
    }

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 80 }}
            style={styles.homeContainer}
        >
            {/* Ambient room lighting — subtle warm gradient suggesting a dimly lit space */}
            <LinearGradient
                colors={[
                    'rgba(30, 25, 20, 0.0)',
                    'rgba(30, 25, 20, 0.4)',
                    'rgba(20, 16, 12, 0.6)',
                    'rgba(12, 10, 8, 0.3)',
                ]}
                locations={[0, 0.4, 0.7, 1]}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                }}
            />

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

            {/* Soft transition between gallery rows */}
            <LinearGradient
                colors={[
                    'rgba(10, 9, 8, 0.0)',
                    'rgba(10, 9, 8, 0.8)',
                    'rgba(10, 9, 8, 0.8)',
                    'rgba(10, 9, 8, 0.0)',
                ]}
                locations={[0, 0.3, 0.7, 1]}
                style={styles.gallerySectionDivider}
            />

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
