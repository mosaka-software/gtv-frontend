import React from 'react';
import { Image, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    Easing,
    FadeIn,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { makeStyles } from './SpotlightHero.styles';
import type { SpotlightHeroProps } from './SpotlightHero.types';

const AnimatedPressable = Animated.createAnimatedComponent(
    require('react-native').Pressable
);

const SpotlightHero: React.FC<SpotlightHeroProps> = ({
    thumbnailUri,
    title,
    description,
    onPlayPress,
}) => {
    const styles = makeStyles();
    const playScale = useSharedValue(1);

    const handlePlayPressIn = () => {
        playScale.value = withSpring(0.9, { damping: 15, stiffness: 400 });
    };

    const handlePlayPressOut = () => {
        playScale.value = withSpring(1, { damping: 12, stiffness: 300 });
    };

    const playAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: playScale.value }],
    }));

    return (
        <View style={styles.container}>
            {thumbnailUri ? (
                <Image
                    source={{ uri: thumbnailUri }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                />
            ) : (
                <LinearGradient
                    colors={[
                        'rgba(200, 149, 108, 0.15)',
                        'rgba(180, 130, 80, 0.08)',
                        '#0A0A0A',
                    ]}
                    locations={[0, 0.5, 1]}
                    style={styles.placeholderContainer}
                />
            )}

            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.95)']}
                locations={[0, 0.5, 1]}
                style={styles.gradientOverlay}
            />

            <Animated.View
                style={styles.overlay}
                entering={FadeIn.delay(400).duration(800).easing(Easing.out(Easing.cubic))}
            >
                <AnimatedPressable
                    style={[styles.playButton, playAnimatedStyle]}
                    onPress={onPlayPress}
                    onPressIn={handlePlayPressIn}
                    onPressOut={handlePlayPressOut}
                    accessibilityRole="button"
                    accessibilityLabel="Play spotlight episode"
                >
                    <Text style={styles.playIcon}>▶</Text>
                </AnimatedPressable>
            </Animated.View>

            <Animated.View
                style={styles.textContainer}
                entering={FadeInUp.delay(300).duration(1100).easing(Easing.out(Easing.cubic))}
            >
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
                <Text style={styles.description} numberOfLines={2}>
                    {description}
                </Text>
            </Animated.View>
        </View>
    );
};

export default SpotlightHero;
