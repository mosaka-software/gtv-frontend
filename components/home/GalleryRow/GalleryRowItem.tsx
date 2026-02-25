import React from "react";
import { Image, Pressable, Text, View } from "react-native";
import { makeStyles } from "./GalleryRow.styles";
import { GalleryRowItemProps } from "./GalleryRow.types";

const GalleryRowItem: React.FC<GalleryRowItemProps> = ({ item, onWatchPress }) => {
    const styles = makeStyles();
    return (
        <Pressable
            style={styles.cardContainer}
            onPress={() => onWatchPress?.(item)}
        >
            {/* The thumbnail — no frame, just the image with shadow for depth */}
            <View style={styles.thumbnailWrapper}>
                <Image
                    source={{ uri: item.thumbnailUri }}
                    style={styles.image}
                />
            </View>

            {/* Title */}
            <Text style={styles.titleText} numberOfLines={1}>
                {item.title}
            </Text>
        </Pressable>
    );
};

export default GalleryRowItem;
