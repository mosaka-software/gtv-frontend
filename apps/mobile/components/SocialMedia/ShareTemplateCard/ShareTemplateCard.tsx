import React, { forwardRef } from 'react';
import { Image, Text, View } from 'react-native';
import { makeStyles } from './ShareTemplateCard.styles';
import type { ShareTemplateCardProps } from './ShareTemplateCard.types';

const ShareTemplateCard = forwardRef<View, ShareTemplateCardProps>(
    ({ thumbnailUri, title, subtitle }, ref) => {
        const styles = makeStyles();

        return (
            <View ref={ref} style={styles.container} collapsable={false}>
                {thumbnailUri ? (
                    <Image source={{ uri: thumbnailUri }} style={styles.thumbnail} />
                ) : (
                    <View style={styles.thumbnail} />
                )}
                <Text style={styles.title} numberOfLines={2}>
                    {title}
                </Text>
                {subtitle && (
                    <Text style={styles.subtitle} numberOfLines={2}>
                        {subtitle}
                    </Text>
                )}
                <Text style={styles.branding}>Guillotine</Text>
            </View>
        );
    },
);

export default ShareTemplateCard;
