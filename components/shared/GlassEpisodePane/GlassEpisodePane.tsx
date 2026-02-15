import React from 'react';
import { Text, View } from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { parseReleaseKwargs, formatScheduledDate } from '@/services/episode/episode.service';
import { NOTION } from '@/styles';
import { makeStyles } from './GlassEpisodePane.styles';
import type { GlassEpisodePaneProps } from './GlassEpisodePane.types';

const AnimatedPressable = Animated.createAnimatedComponent(
    require('react-native').Pressable
);

const GlassEpisodePane: React.FC<GlassEpisodePaneProps> = ({
    id,
    title,
    description,
    episodeNumber,
    onPress,
    released,
    releaseKwargs,
    isFeatured = false,
    isCentered = false,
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

    const enterDelay = isFeatured ? 200 : 400 + index * 100;

    return (
        <Animated.View
            entering={FadeIn.delay(enterDelay).duration(600).easing(Easing.out(Easing.cubic))}
        >
            <AnimatedPressable
                style={[
                    styles.pane,
                    isFeatured && styles.paneFeatured,
                    isCentered && styles.paneCentered,
                    !released && styles.paneUnreleased,
                    animatedStyle,
                ]}
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={!released}
                accessibilityRole="button"
                accessibilityLabel={`Episode ${episodeNumber}: ${title}${!released ? ' - Unreleased' : ''}`}
            >
                {isCentered && (
                    <LinearGradient
                        colors={[`${NOTION.accent}18`, 'transparent']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.centeredGradientOverlay}
                        pointerEvents="none"
                    />
                )}

                <View style={styles.headerRow}>
                    <Text style={styles.episodeNumber}>EP {String(episodeNumber).padStart(2, '0')}</Text>
                    {released ? (
                        <Text style={styles.playLabel}>PLAY ▶</Text>
                    ) : (
                        <Text style={styles.unreleasedLabel}>UNRELEASED</Text>
                    )}
                </View>

                <Text
                    style={[
                        styles.title,
                        isFeatured && styles.titleFeatured,
                        !released && styles.titleUnreleased,
                    ]}
                    numberOfLines={1}
                >
                    {title}
                </Text>

                <Text
                    style={[
                        styles.description,
                        !released && styles.descriptionUnreleased,
                    ]}
                    numberOfLines={2}
                >
                    {description}
                </Text>

                <View style={[styles.accentLine, isFeatured && styles.accentLineFeatured]} />

                {!released && scheduledReleaseTs && (
                    <Text style={styles.releaseDateText}>
                        {formatScheduledDate(scheduledReleaseTs)}
                    </Text>
                )}
            </AnimatedPressable>
        </Animated.View>
    );
};

export default GlassEpisodePane;
