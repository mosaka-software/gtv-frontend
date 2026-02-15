import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { parseReleaseKwargs, formatScheduledDate } from '@/services/episode/episode.service';
import { formatPrice } from '@/utils/formatPrice';
import { makeStyles } from './EpisodeTile.styles';
import type { EpisodeTileProps } from './EpisodeTile.types';

const EpisodeTile: React.FC<EpisodeTileProps> = ({
    id,
    title,
    description,
    onPress,
    onBuyPress,
    released,
    releaseKwargs,
    price,
    currency,
    hasWatchAccess,
}) => {
    const styles = makeStyles();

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

    const renderActionButton = () => {
        if (!released) {
            // Unreleased episode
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
            // User has access - show Watch button
            return (
                <View style={styles.watchButton}>
                    <Text style={styles.watchButtonText}>Watch</Text>
                </View>
            );
        }

        if (price !== null) {
            // User needs to purchase - show Buy button
            return (
                <View style={styles.buyButton}>
                    <Text style={styles.buyButtonText}>
                        Buy {formatPrice(price, currency)}
                    </Text>
                </View>
            );
        }

        // Free content without access (shouldn't happen normally)
        return (
            <View style={styles.watchButton}>
                <Text style={styles.watchButtonText}>Watch</Text>
            </View>
        );
    };

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && isInteractive && styles.pressed,
            ]}
            onPress={handlePress}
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
        </Pressable>
    );
};

export default EpisodeTile;
