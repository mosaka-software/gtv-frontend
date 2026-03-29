import React, { useEffect } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    interpolate,
    Easing,
} from 'react-native-reanimated';

interface ShimmerProps {
    width: number | string;
    height: number;
    borderRadius?: number;
    style?: ViewStyle;
}

const Shimmer: React.FC<ShimmerProps> = ({
    width,
    height,
    borderRadius = 8,
    style,
}) => {
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(
            withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );
    }, [progress]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: interpolate(progress.value, [0, 1], [0.06, 0.12]),
    }));

    return (
        <Animated.View
            style={[
                {
                    width: width as number,
                    height,
                    borderRadius,
                    backgroundColor: '#FFFFFF',
                },
                animatedStyle,
                style,
            ]}
        />
    );
};

export const SeriesHomeSkeleton: React.FC = () => {
    return (
        <Animated.View style={skeletonStyles.container}>
            {/* Hero skeleton */}
            <Shimmer width="100%" height={280} borderRadius={0} />

            {/* Tab bar skeleton */}
            <Animated.View style={skeletonStyles.tabBar}>
                <Shimmer width={80} height={14} borderRadius={4} />
                <Shimmer width={80} height={14} borderRadius={4} />
            </Animated.View>

            {/* Episode tile skeletons */}
            {[0, 1, 2].map((i) => (
                <Animated.View key={i} style={skeletonStyles.episodeRow}>
                    <Animated.View style={skeletonStyles.episodeContent}>
                        <Shimmer width={180 - i * 20} height={16} borderRadius={4} />
                        <Shimmer
                            width={220 - i * 15}
                            height={12}
                            borderRadius={4}
                            style={{ marginTop: 8 }}
                        />
                    </Animated.View>
                    <Shimmer width={70} height={32} borderRadius={16} />
                </Animated.View>
            ))}
        </Animated.View>
    );
};

const skeletonStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
    },
    tabBar: {
        flexDirection: 'row',
        gap: 32,
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    episodeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    episodeContent: {
        flex: 1,
    },
});

export default Shimmer;
