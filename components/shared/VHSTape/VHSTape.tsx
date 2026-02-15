import React from 'react';
import { Text, View } from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { parseReleaseKwargs, formatScheduledDate } from '@/services/episode/episode.service';
import { makeStyles } from './VHSTape.styles';
import type { VHSTapeProps } from './VHSTape.types';

const AnimatedPressable = Animated.createAnimatedComponent(
    require('react-native').Pressable
);

const VHSTape: React.FC<VHSTapeProps> = ({
    id,
    title,
    description,
    episodeNumber,
    onPress,
    released,
    releaseKwargs,
    isFeatured = false,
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
                    styles.tapeBody,
                    animatedStyle,
                    !released && styles.unreleased,
                ]}
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={!released}
                accessibilityRole="button"
                accessibilityLabel={`Episode ${episodeNumber}: ${title}${!released ? ' - Unreleased' : ''}`}
            >
                <View style={styles.topRidge} />

                <View style={styles.reelWindow}>
                    <View style={styles.reel}>
                        <View style={styles.reelHub} />
                    </View>
                    <View style={styles.reelGuard} />
                    <View style={styles.reel}>
                        <View style={styles.reelHub} />
                    </View>
                </View>

                <View style={styles.labelArea}>
                    <Text style={styles.episodeNumber}>
                        EP {episodeNumber}
                    </Text>
                    <Text style={styles.episodeTitle} numberOfLines={1}>
                        {title}
                    </Text>
                    <Text style={styles.episodeDescription} numberOfLines={2}>
                        {description}
                    </Text>
                    <View style={styles.statusRow}>
                        {released ? (
                            <Text style={styles.playLabel}>PLAY ▶</Text>
                        ) : (
                            <View>
                                <Text style={styles.unreleasedStamp}>UNRELEASED</Text>
                                {scheduledReleaseTs && (
                                    <Text style={styles.releaseDateText}>
                                        {formatScheduledDate(scheduledReleaseTs)}
                                    </Text>
                                )}
                            </View>
                        )}
                    </View>
                </View>

                <View style={styles.bottomRidge} />
            </AnimatedPressable>
        </Animated.View>
    );
};

export default VHSTape;
