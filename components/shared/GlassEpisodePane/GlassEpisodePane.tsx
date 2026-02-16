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
import { formatPrice } from '@/utils/formatPrice';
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
    onBuyPress,
    released,
    releaseKwargs,
    price,
    currency,
    hasWatchAccess,
    isFeatured = false,
    isCentered = false,
    index = 0,
}) => {
    const styles = makeStyles();
    const scale = useSharedValue(1);

    const scheduledReleaseTs = releaseKwargs
        ? parseReleaseKwargs(releaseKwargs).scheduled_release_ts
        : undefined;

    const canWatch = released && hasWatchAccess;
    const canBuy = released && !hasWatchAccess && price !== null;
    const isInteractive = canWatch || canBuy;

    const handlePress = () => {
        if (canWatch && onPress) {
            onPress(id);
        } else if (canBuy && onBuyPress) {
            onBuyPress();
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
            <View>
            {isCentered && (
                <View style={styles.depthGlow} pointerEvents="none">
                    <LinearGradient
                        colors={[
                            'transparent',
                            'rgba(100, 80, 200, 0.25)',
                            'rgba(120, 100, 220, 0.35)',
                            'rgba(100, 80, 200, 0.25)',
                            'transparent',
                        ]}
                        start={{ x: 0.1, y: 0 }}
                        end={{ x: 0.9, y: 1 }}
                        style={styles.depthGlowGradient}
                    />
                </View>
            )}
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
                disabled={!isInteractive}
                accessibilityRole="button"
                accessibilityLabel={`Episode ${episodeNumber}: ${title}${!released ? ' - Unreleased' : canBuy ? ` - ${formatPrice(price!, currency)}` : ''}`}
            >
                {/* Iridescent shimmer — diagonal teal-blue to violet-pink */}
                <LinearGradient
                    colors={
                        isCentered
                            ? ['rgba(100, 180, 220, 0.12)', 'rgba(160, 120, 220, 0.10)', 'rgba(220, 140, 200, 0.08)']
                            : ['rgba(100, 160, 200, 0.06)', 'rgba(140, 120, 180, 0.04)', 'rgba(180, 130, 170, 0.03)']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.chromeGradientOverlay}
                    pointerEvents="none"
                />

                {/* Top shine streak — simulates chrome light catch */}
                <LinearGradient
                    colors={
                        isCentered
                            ? ['rgba(220, 230, 255, 0.18)', 'rgba(200, 210, 240, 0.06)', 'transparent']
                            : ['rgba(200, 210, 230, 0.10)', 'rgba(190, 200, 220, 0.03)', 'transparent']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.3, y: 1 }}
                    style={styles.shineOverlay}
                    pointerEvents="none"
                />

                {/* Chrome edge — thin bright reflective line at top */}
                <LinearGradient
                    colors={
                        isCentered
                            ? ['rgba(180, 200, 255, 0.5)', 'rgba(200, 180, 240, 0.4)', 'rgba(180, 200, 255, 0.5)']
                            : ['rgba(180, 200, 240, 0.2)', 'rgba(190, 180, 220, 0.15)', 'rgba(180, 200, 240, 0.2)']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.chromeEdge}
                    pointerEvents="none"
                />

                <View style={styles.headerRow}>
                    <Text style={[styles.episodeNumber, isCentered && styles.episodeNumberCentered]}>
                        EP {String(episodeNumber).padStart(2, '0')}
                    </Text>
                    {!released ? (
                        <Text style={styles.unreleasedLabel}>UNRELEASED</Text>
                    ) : canWatch ? (
                        <Text style={[styles.playLabel, isCentered && styles.playLabelCentered]}>PLAY ▶</Text>
                    ) : canBuy ? (
                        <Text style={[styles.playLabel, isCentered && styles.playLabelCentered]}>BUY {formatPrice(price!, currency)}</Text>
                    ) : (
                        <Text style={[styles.playLabel, isCentered && styles.playLabelCentered]}>PLAY ▶</Text>
                    )}
                </View>

                <Text
                    style={[
                        styles.title,
                        isFeatured && styles.titleFeatured,
                        isCentered && styles.titleCentered,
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

                <View style={[
                    styles.accentLine,
                    isFeatured && styles.accentLineFeatured,
                    isCentered && styles.accentLineCentered,
                ]} />

                {!released && scheduledReleaseTs && (
                    <Text style={styles.releaseDateText}>
                        {formatScheduledDate(scheduledReleaseTs)}
                    </Text>
                )}
            </AnimatedPressable>
            </View>
        </Animated.View>
    );
};

export default GlassEpisodePane;
