import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        pane: {
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.12)',
            borderTopColor: 'rgba(255, 255, 255, 0.18)',
            padding: 16,
        },
        paneFeatured: {
            backgroundColor: 'rgba(255, 255, 255, 0.09)',
            padding: 20,
        },
        paneUnreleased: {
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderColor: 'rgba(255, 255, 255, 0.06)',
            borderTopColor: 'rgba(255, 255, 255, 0.08)',
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
        },
        episodeNumber: {
            fontSize: 11,
            fontWeight: '700',
            color: NOTION.accent,
            letterSpacing: 1.8,
            textTransform: 'uppercase',
        },
        playLabel: {
            fontSize: 12,
            fontWeight: '600',
            color: NOTION.accent,
            letterSpacing: 0.8,
        },
        unreleasedLabel: {
            fontSize: 11,
            fontWeight: '500',
            color: 'rgba(255, 255, 255, 0.3)',
            letterSpacing: 0.5,
            textTransform: 'uppercase',
        },
        title: {
            fontSize: 17,
            fontWeight: '600',
            color: NOTION.text,
            marginBottom: 6,
        },
        titleFeatured: {
            fontSize: 19,
        },
        titleUnreleased: {
            color: 'rgba(255, 255, 255, 0.4)',
        },
        description: {
            fontSize: 13,
            color: 'rgba(255, 255, 255, 0.5)',
            lineHeight: 18,
            marginBottom: 12,
        },
        descriptionUnreleased: {
            color: 'rgba(255, 255, 255, 0.25)',
        },
        accentLine: {
            height: 1,
            backgroundColor: 'rgba(155, 166, 144, 0.3)',
        },
        accentLineFeatured: {
            backgroundColor: 'rgba(155, 166, 144, 0.45)',
        },
        releaseDateText: {
            fontSize: 10,
            color: 'rgba(255, 255, 255, 0.25)',
            marginTop: 4,
            textAlign: 'right',
        },
    });
