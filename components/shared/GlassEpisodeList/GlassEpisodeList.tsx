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
import GlassEpisodePane from '@/components/shared/GlassEpisodePane';
import { makeStyles } from './GlassEpisodeList.styles';
import type { GlassEpisodeListProps } from './GlassEpisodeList.types';

const FeaturedPane: React.FC<{
    episode: GlassEpisodeListProps['episodes'][0];
    onPress: (id: number) => void;
}> = ({ episode, onPress }) => {
    const styles = makeStyles();

    const translateY = useSharedValue(0);
    const glowOpacity = useSharedValue(0.15);

    useEffect(() => {
        translateY.value = withRepeat(
            withTiming(-6, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
            -1,
            true,
        );
        glowOpacity.value = withRepeat(
            withTiming(0.4, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
            -1,
            true,
        );
    }, []);

    const floatStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const glowStyle = useAnimatedStyle(() => ({
        opacity: glowOpacity.value,
    }));

    return (
        <Animated.View
            entering={FadeIn.delay(200).duration(800).easing(Easing.out(Easing.cubic))}
            style={styles.featuredSection}
        >
            <Text style={styles.featuredLabel}>UP NEXT</Text>
            <Animated.View style={[styles.featuredPaneWrapper, floatStyle]}>
                <Animated.View style={[styles.glowLayer, glowStyle]} />
                <GlassEpisodePane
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

const GlassEpisodeList: React.FC<GlassEpisodeListProps> = ({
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
    const remainingEpisodes = episodes.slice(1);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            <FeaturedPane
                episode={featuredEpisode}
                onPress={onEpisodePress}
            />

            {remainingEpisodes.length > 0 && (
                <View style={styles.listSection}>
                    <Animated.View entering={FadeIn.delay(600).duration(500)}>
                        <Text style={styles.dividerLabel}>ALL EPISODES</Text>
                    </Animated.View>

                    {remainingEpisodes.map((episode, index) => (
                        <GlassEpisodePane
                            key={episode.id}
                            id={episode.id}
                            title={episode.title}
                            description={episode.description}
                            episodeNumber={index + 2}
                            onPress={onEpisodePress}
                            released={episode.released}
                            releaseKwargs={episode.release_kwargs}
                            index={index}
                        />
                    ))}
                </View>
            )}
        </ScrollView>
    );
};

export default GlassEpisodeList;
