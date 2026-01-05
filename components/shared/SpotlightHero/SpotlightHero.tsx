import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { makeStyles } from './SpotlightHero.styles';
import type { SpotlightHeroProps } from './SpotlightHero.types';

const SpotlightHero: React.FC<SpotlightHeroProps> = ({
    thumbnailUri,
    title,
    description,
    onPlayPress,
}) => {
    const styles = makeStyles();

    return (
        <View style={styles.container}>
            {thumbnailUri ? (
                <Image
                    source={{ uri: thumbnailUri }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                />
            ) : (
                <View style={styles.placeholderContainer}>
                    <Text style={styles.placeholderText}>No thumbnail</Text>
                </View>
            )}

            <View style={styles.overlay}>
                <Pressable
                    style={({ pressed }) => [
                        styles.playButton,
                        pressed && styles.playButtonPressed,
                    ]}
                    onPress={onPlayPress}
                    accessibilityRole="button"
                    accessibilityLabel="Play spotlight episode"
                >
                    <Text style={styles.playIcon}>▶</Text>
                </Pressable>
            </View>

            <View style={styles.textContainer}>
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
                <Text style={styles.description} numberOfLines={2}>
                    {description}
                </Text>
            </View>
        </View>
    );
};

export default SpotlightHero;
