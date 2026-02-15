import React, { useCallback, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, {
    Extrapolation,
    interpolate,
    runOnJS,
    SharedValue,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
} from 'react-native-reanimated';
import GlassEpisodePane from '@/components/shared/GlassEpisodePane';
import {
    makeStyles,
    SNAP_INTERVAL,
} from './GlassEpisodeList.styles';
import type { GlassEpisodeListProps } from './GlassEpisodeList.types';

const SPROCKET_COUNT = 40;

const FilmRail: React.FC = () => {
    const styles = makeStyles();
    const sprockets = useMemo(
        () => Array.from({ length: SPROCKET_COUNT }, (_, i) => i),
        [],
    );

    return (
        <View style={styles.filmRail}>
            {sprockets.map((i) => (
                <View key={i} style={styles.sprocketHole} />
            ))}
        </View>
    );
};

const CoverFlowCard: React.FC<{
    index: number;
    scrollY: SharedValue<number>;
    children: React.ReactNode;
}> = ({ index, scrollY, children }) => {
    const styles = makeStyles();

    const animatedStyle = useAnimatedStyle(() => {
        const inputRange = [
            (index - 1) * SNAP_INTERVAL,
            index * SNAP_INTERVAL,
            (index + 1) * SNAP_INTERVAL,
        ];

        const rotateX = interpolate(
            scrollY.value,
            inputRange,
            [45, 0, -45],
            Extrapolation.CLAMP,
        );

        const scale = interpolate(
            scrollY.value,
            inputRange,
            [0.8, 1, 0.8],
            Extrapolation.CLAMP,
        );

        const opacity = interpolate(
            scrollY.value,
            inputRange,
            [0.5, 1, 0.5],
            Extrapolation.CLAMP,
        );

        const translateZ = interpolate(
            scrollY.value,
            inputRange,
            [-50, 0, -50],
            Extrapolation.CLAMP,
        );

        return {
            transform: [
                { perspective: 800 },
                { rotateX: `${rotateX}deg` },
                { scale },
                { translateY: translateZ * 0.3 },
            ],
            opacity,
        };
    });

    return (
        <Animated.View style={[styles.cardWrapper, animatedStyle]}>
            {children}
        </Animated.View>
    );
};

const GlassEpisodeList: React.FC<GlassEpisodeListProps> = ({
    episodes,
    onEpisodePress,
}) => {
    const styles = makeStyles();
    const scrollY = useSharedValue(0);
    const [centeredIndex, setCenteredIndex] = useState(0);

    const updateCenteredIndex = useCallback((index: number) => {
        setCenteredIndex(index);
    }, []);

    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            scrollY.value = event.contentOffset.y;
            const newIndex = Math.round(event.contentOffset.y / SNAP_INTERVAL);
            runOnJS(updateCenteredIndex)(newIndex);
        },
    });

    if (!episodes || episodes.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No episodes yet</Text>
            </View>
        );
    }

    return (
        <View style={styles.filmStripContainer}>
            <FilmRail />

            <View style={styles.coverFlowArea}>
                <Animated.ScrollView
                    onScroll={scrollHandler}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                    snapToInterval={SNAP_INTERVAL}
                    decelerationRate="fast"
                    contentContainerStyle={styles.scrollContent}
                >
                    {episodes.map((episode, index) => (
                        <CoverFlowCard
                            key={episode.id}
                            index={index}
                            scrollY={scrollY}
                        >
                            <GlassEpisodePane
                                id={episode.id}
                                title={episode.title}
                                description={episode.description}
                                episodeNumber={index + 1}
                                onPress={onEpisodePress}
                                released={episode.released}
                                releaseKwargs={episode.release_kwargs}
                                isCentered={index === centeredIndex}
                                index={index}
                            />
                        </CoverFlowCard>
                    ))}
                </Animated.ScrollView>
            </View>

            <FilmRail />
        </View>
    );
};

export default GlassEpisodeList;
