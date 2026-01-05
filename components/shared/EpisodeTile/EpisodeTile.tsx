import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { makeStyles } from './EpisodeTile.styles';
import type { EpisodeTileProps } from './EpisodeTile.types';

const EpisodeTile: React.FC<EpisodeTileProps> = ({
    id,
    title,
    description,
    onPress,
}) => {
    const styles = makeStyles();

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && styles.pressed,
            ]}
            onPress={() => onPress?.(id)}
            accessibilityRole="button"
            accessibilityLabel={`Episode: ${title}`}
        >
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
                <Text style={styles.description} numberOfLines={2}>
                    {description}
                </Text>
            </View>
        </Pressable>
    );
};

export default EpisodeTile;
