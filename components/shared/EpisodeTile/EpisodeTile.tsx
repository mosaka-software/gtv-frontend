import React from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { parseReleaseKwargs, formatScheduledDate } from '@/services/episode/episode.service';
import { makeStyles } from './EpisodeTile.styles';
import type { EpisodeTileProps } from './EpisodeTile.types';

const AnimatedPressable = Animated.createAnimatedComponent(
    require('react-native').Pressable
);

const EpisodeTile: React.FC<EpisodeTileProps> = ({
    id,
    title,
    description,
    onPress,
    released,
    releaseKwargs,
    index = 0,
}) => {
    const styles = makeStyles();
    const scale = useSharedValue(1);

    const scheduledReleaseTs = releaseKwargs
        ? parseReleaseKwargs(releaseKwargs).scheduled_release_ts
        : undefined;

    const handlePress = () => {
        if (released && onPress) {
            onPress(id);
        }
    };

    const handlePressIn = () => {
        scale.value = withSpring(0.97, { damping: 15, stiffness: 400 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View
            entering={FadeIn.delay(index * 120).duration(600).easing(Easing.out(Easing.cubic))}
        >
            <AnimatedPressable
                style={[styles.container, animatedStyle]}
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={!released}
                accessibilityRole="button"
                accessibilityLabel={`Episode: ${title}${!released ? ' - Unreleased' : ''}`}
            >
                <View style={styles.content}>
                    <Text style={styles.title} numberOfLines={1}>
                        {title}
                    </Text>
                    <Text style={styles.description} numberOfLines={2}>
                        {description}
                    </Text>
                </View>

                <View style={styles.actionContainer}>
                    {released ? (
                        <View style={styles.watchButton}>
                            <Text style={styles.watchButtonText}>Watch</Text>
                        </View>
                    ) : (
                        <>
                            <View style={styles.unreleasedPill}>
                                <Text style={styles.unreleasedText}>Unreleased</Text>
                            </View>
                            {scheduledReleaseTs && (
                                <Text style={styles.releaseDateLabel}>
                                    {formatScheduledDate(scheduledReleaseTs)}
                                </Text>
                            )}
                        </>
                    )}
                </View>
            </AnimatedPressable>
        </Animated.View>
    );
};

export default EpisodeTile;
