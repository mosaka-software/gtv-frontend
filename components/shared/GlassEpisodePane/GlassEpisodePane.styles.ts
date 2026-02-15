import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        pane: {
            backgroundColor: 'rgba(155, 166, 144, 0.08)',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: 'rgba(155, 166, 144, 0.2)',
            borderTopColor: 'rgba(200, 210, 190, 0.3)',
            padding: 16,
        },
        paneFeatured: {
            backgroundColor: 'rgba(155, 166, 144, 0.12)',
            padding: 20,
        },
        paneCentered: {
            backgroundColor: 'rgba(155, 166, 144, 0.14)',
            borderColor: 'rgba(155, 166, 144, 0.3)',
            borderTopColor: 'rgba(200, 210, 190, 0.4)',
            padding: 20,
        },
        paneUnreleased: {
            backgroundColor: 'rgba(120, 140, 160, 0.05)',
            borderColor: 'rgba(120, 140, 160, 0.1)',
            borderTopColor: 'rgba(150, 170, 190, 0.15)',
        },
        centeredGradientOverlay: {
            ...StyleSheet.absoluteFillObject,
            borderRadius: 16,
            overflow: 'hidden',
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
