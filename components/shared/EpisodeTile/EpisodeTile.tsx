import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { parseReleaseKwargs, formatScheduledDate } from '@/services/episode/episode.service';
import { makeStyles } from './EpisodeTile.styles';
import type { EpisodeTileProps } from './EpisodeTile.types';

const EpisodeTile: React.FC<EpisodeTileProps> = ({
    id,
    title,
    description,
    onPress,
    released,
    releaseType,
    releaseKwargs,
}) => {
    const styles = makeStyles();

    const scheduledReleaseTs = releaseKwargs
        ? parseReleaseKwargs(releaseKwargs).scheduled_release_ts
        : undefined;

    const handlePress = () => {
        if (released && onPress) {
            onPress(id);
        }
    };

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && released && styles.pressed,
            ]}
            onPress={handlePress}
            disabled={!released}
            accessibilityRole="button"
            accessibilityLabel={`Episode: ${title}${!released ? ' - Unreleased' : ''}`}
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
                {released ? (
                    <View style={styles.watchButton}>
                        <Text style={styles.watchButtonText}>Watch</Text>
                    </View>
                ) : (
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
                )}
            </View>
        </Pressable>
    );
};

export default EpisodeTile;
