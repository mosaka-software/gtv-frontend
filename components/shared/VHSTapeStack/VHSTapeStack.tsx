import React, { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import VHSTape from '@/components/shared/VHSTape';
import { makeStyles } from './VHSTapeStack.styles';
import type { VHSTapeStackProps } from './VHSTapeStack.types';

const ROTATION_PATTERN = [-0.5, 0.7, -0.3, 0.8, -0.6, 0.4];

const getStackRotation = (index: number): number =>
    ROTATION_PATTERN[index % ROTATION_PATTERN.length];

const FeaturedTape: React.FC<{
    episode: VHSTapeStackProps['episodes'][0];
    onPress: (id: number) => void;
}> = ({ episode, onPress }) => {
    const styles = makeStyles();

    const translateY = useSharedValue(0);
    const rotate = useSharedValue(0);
    const glowOpacity = useSharedValue(0.15);

    useEffect(() => {
        translateY.value = withRepeat(
            withTiming(-8, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
            -1,
            true,
        );
        rotate.value = withRepeat(
            withTiming(1.5, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true,
        );
        glowOpacity.value = withRepeat(
            withTiming(0.45, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true,
        );
    }, []);

    const floatStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { rotate: `${rotate.value}deg` },
        ],
    }));

    const glowStyle = useAnimatedStyle(() => ({
        opacity: glowOpacity.value,
    }));

    return (
        <Animated.View
            entering={FadeIn.delay(200).duration(800).easing(Easing.out(Easing.cubic))}
            style={styles.featuredSection}
        >
            <Text style={styles.featuredLabel}>NOW PLAYING</Text>
            <Animated.View style={[styles.featuredTapeWrapper, floatStyle]}>
                <Animated.View style={[styles.glowLayer, glowStyle]} />
                <VHSTape
                    id={episode.id}
                    title={episode.title}
                    description={episode.description}
                    episodeNumber={1}
                    onPress={onPress}
                    released={episode.released}
                    releaseKwargs={episode.release_kwargs}
                    isFeatured
                />
            </Animated.View>
        </Animated.View>
    );
};

const VHSTapeStack: React.FC<VHSTapeStackProps> = ({
    episodes,
    onEpisodePress,
}) => {
    const styles = makeStyles();

    if (!episodes || episodes.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No episodes yet</Text>
            </View>
        );
    }

    const featuredEpisode = episodes[0];
    const stackedEpisodes = episodes.slice(1);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            <FeaturedTape
                episode={featuredEpisode}
                onPress={onEpisodePress}
            />

            {stackedEpisodes.length > 0 && (
                <View style={styles.collectionSection}>
                    <Animated.View
                        entering={FadeIn.delay(600).duration(500)}
                    >
                        <Text style={styles.collectionLabel}>THE COLLECTION</Text>
                    </Animated.View>

                    {stackedEpisodes.map((episode, index) => (
                        <View
                            key={episode.id}
                            style={{
                                marginTop: index === 0 ? 0 : -18,
                                zIndex: stackedEpisodes.length - index,
                                transform: [{ rotate: `${getStackRotation(index)}deg` }],
                            }}
                        >
                            <VHSTape
                                id={episode.id}
                                title={episode.title}
                                description={episode.description}
                                episodeNumber={index + 2}
                                onPress={onEpisodePress}
                                released={episode.released}
                                releaseKwargs={episode.release_kwargs}
                                index={index}
                            />
                        </View>
                    ))}
                </View>
            )}
        </ScrollView>
    );
};

export default VHSTapeStack;
