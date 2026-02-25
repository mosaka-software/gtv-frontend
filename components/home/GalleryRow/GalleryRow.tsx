import React from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
    Extrapolation,
    interpolate,
    SharedValue,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
} from "react-native-reanimated";
import { makeStyles, CARD_WIDTH, CARD_SPACING } from "./GalleryRow.styles";
import GalleryRowItem from "./GalleryRowItem";

import type { GalleryItem, GalleryRowProps } from "./GalleryRow.types";

const SNAP_INTERVAL = CARD_WIDTH + CARD_SPACING;

const FloatingCard: React.FC<{
    index: number;
    scrollX: SharedValue<number>;
    item: GalleryItem;
    onPress?: (item: GalleryItem) => void;
}> = ({ index, scrollX, item, onPress }) => {
    const styles = makeStyles();

    const animatedStyle = useAnimatedStyle(() => {
        const inputRange = [
            (index - 1) * SNAP_INTERVAL,
            index * SNAP_INTERVAL,
            (index + 1) * SNAP_INTERVAL,
        ];

        // Cards tilt more dramatically as they scroll away
        const rotateY = interpolate(
            scrollX.value,
            inputRange,
            [25, 0, -25],
            Extrapolation.CLAMP,
        );

        // Focused card is full size, neighbors shrink noticeably
        const scale = interpolate(
            scrollX.value,
            inputRange,
            [0.72, 1, 0.72],
            Extrapolation.CLAMP,
        );

        // Neighbors recede into the darkness
        const opacity = interpolate(
            scrollX.value,
            inputRange,
            [0.35, 1, 0.35],
            Extrapolation.CLAMP,
        );

        // Neighbors sink slightly — the focused card rises
        const translateY = interpolate(
            scrollX.value,
            inputRange,
            [16, 0, 16],
            Extrapolation.CLAMP,
        );

        return {
            transform: [
                { perspective: 600 },
                { rotateY: `${rotateY}deg` },
                { scale },
                { translateY },
            ],
            opacity,
        };
    });

    return (
        <Animated.View style={[styles.floatingCardWrapper, animatedStyle]}>
            <GalleryRowItem item={item} onWatchPress={onPress} />
        </Animated.View>
    );
};

const GalleryRow: React.FC<GalleryRowProps> = ({ title, items, onItemWatchPress }) => {
    const styles = makeStyles();
    const scrollX = useSharedValue(0);

    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            scrollX.value = event.contentOffset.x;
        },
    });

    return (
        <View style={styles.galleryRowContainer}>
            <Text style={styles.galleryRowHeader}>{title}</Text>

            {/* Floor reflection — single continuous wash behind the row */}
            <LinearGradient
                colors={[
                    'transparent',
                    'rgba(210, 200, 185, 0.05)',
                    'rgba(210, 200, 185, 0.22)',
                    'rgba(200, 192, 178, 0.10)',
                    'rgba(185, 180, 170, 0.03)',
                    'transparent',
                ]}
                locations={[0, 0.25, 0.52, 0.7, 0.85, 1]}
                style={styles.floorReflection}
                pointerEvents="none"
            />

            <Animated.ScrollView
                horizontal
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                showsHorizontalScrollIndicator={false}
                snapToInterval={SNAP_INTERVAL}
                decelerationRate="fast"
                style={{ overflow: 'visible' }}
                contentContainerStyle={styles.scrollContent}
            >
                {items.map((item, index) => (
                    <FloatingCard
                        key={item.id}
                        index={index}
                        scrollX={scrollX}
                        item={item}
                        onPress={onItemWatchPress}
                    />
                ))}
            </Animated.ScrollView>
        </View>
    );
};

export default GalleryRow;
