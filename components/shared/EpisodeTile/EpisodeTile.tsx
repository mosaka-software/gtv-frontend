import React from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { parseReleaseKwargs, formatScheduledDate } from '@/services/episode/episode.service';
import { formatPrice } from '@/utils/formatPrice';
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
    onBuyPress,
    released,
    releaseKwargs,
    index = 0,
    price,
    currency,
    hasWatchAccess,
}) => {
    const styles = makeStyles();
    const scale = useSharedValue(1);

    const scheduledReleaseTs = releaseKwargs
        ? parseReleaseKwargs(releaseKwargs).scheduled_release_ts
        : undefined;

    // Determine if the tile is interactive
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

    const renderActionButton = () => {
        if (!released) {
            return (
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
            );
        }

        if (hasWatchAccess) {
            return (
                <View style={styles.watchButton}>
                    <Text style={styles.watchButtonText}>Watch</Text>
                </View>
            );
        }

        if (price !== null) {
            return (
                <View style={styles.buyButton}>
                    <Text style={styles.buyButtonText}>
                        Buy {formatPrice(price, currency)}
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.watchButton}>
                <Text style={styles.watchButtonText}>Watch</Text>
            </View>
        );
    };

    return (
        <Animated.View
            entering={FadeIn.delay(index * 120).duration(600).easing(Easing.out(Easing.cubic))}
        >
            <AnimatedPressable
                style={[styles.container, animatedStyle]}
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={!isInteractive}
                accessibilityRole="button"
                accessibilityLabel={`Episode: ${title}${!released ? ' - Unreleased' : canBuy ? ` - ${formatPrice(price!, currency)}` : ''}`}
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
                    {renderActionButton()}
                </View>
            </AnimatedPressable>
        </Animated.View>
    );
};

export default EpisodeTile;
