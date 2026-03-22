import React, { useCallback, useState } from 'react';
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
            [0.75, 1, 0.75],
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
                { translateY: translateZ * 0.5 },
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
    onBuyPress,
    onSharePress,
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
        <Animated.ScrollView
            style={styles.container}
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
                        onBuyPress={() => onBuyPress(episode)}
                        released={episode.released}
                        releaseType={episode.release_type}
                        releaseKwargs={episode.release_kwargs}
                        price={episode.price}
                        currency={episode.currency}
                        hasWatchAccess={episode.has_access}
                        isCentered={index === centeredIndex}
                        index={index}
                        hidden={episode.hidden}
                        fundraiseProgress={episode.fundraise_progress}
                        fundraiseAmount={episode.fundraise_end !== undefined && episode.fundraise_start !== undefined
                            ? episode.fundraise_end - episode.fundraise_start
                            : undefined}
                        onSharePress={onSharePress}
                    />
                </CoverFlowCard>
            ))}
        </Animated.ScrollView>
    );
};

export default GlassEpisodeList;
