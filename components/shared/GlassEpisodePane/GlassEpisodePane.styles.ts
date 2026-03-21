import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        pane: {
            backgroundColor: 'rgba(140, 160, 200, 0.08)',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: 'rgba(180, 190, 220, 0.2)',
            borderTopColor: 'rgba(220, 225, 240, 0.35)',
            borderLeftColor: 'rgba(200, 180, 220, 0.15)',
            padding: 16,
            overflow: 'hidden',
        },
        paneFeatured: {
            backgroundColor: 'rgba(160, 170, 210, 0.12)',
            padding: 20,
        },
        paneCentered: {
            backgroundColor: 'rgba(140, 160, 220, 0.14)',
            borderColor: 'rgba(180, 190, 240, 0.35)',
            borderTopColor: 'rgba(230, 235, 255, 0.5)',
            borderLeftColor: 'rgba(200, 170, 240, 0.25)',
            padding: 20,
        },
        paneUnreleased: {
            backgroundColor: 'rgba(100, 110, 140, 0.05)',
            borderColor: 'rgba(120, 130, 160, 0.1)',
            borderTopColor: 'rgba(150, 160, 180, 0.12)',
        },
        // Iridescent shimmer — diagonal gradient from teal-blue to violet-pink
        chromeGradientOverlay: {
            ...StyleSheet.absoluteFillObject,
            borderRadius: 16,
            overflow: 'hidden',
        },
        // Secondary shine layer — horizontal light streak
        shineOverlay: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 48,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            overflow: 'hidden',
        },
        // Chrome edge highlight — thin reflective strip at top
        chromeEdge: {
            position: 'absolute',
            top: 0,
            left: 16,
            right: 16,
            height: 1,
            borderRadius: 0.5,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
        },
        headerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        headerRight: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        hiddenBadge: {
            backgroundColor: 'rgba(180, 190, 210, 0.15)',
            borderRadius: 4,
            paddingHorizontal: 6,
            paddingVertical: 2,
        },
        hiddenBadgeText: {
            fontSize: 9,
            fontWeight: '600',
            color: 'rgba(180, 190, 210, 0.5)',
            letterSpacing: 0.8,
        },
        episodeNumber: {
            fontSize: 11,
            fontWeight: '700',
            color: '#B8C4E0',
            letterSpacing: 1.8,
            textTransform: 'uppercase',
        },
        episodeNumberCentered: {
            color: '#D0D8F0',
        },
        playLabel: {
            fontSize: 12,
            fontWeight: '600',
            color: NOTION.accent,
            letterSpacing: 0.8,
        },
        playLabelCentered: {
            color: '#C8D8C0',
        },
        unreleasedLabel: {
            fontSize: 11,
            fontWeight: '500',
            color: 'rgba(180, 190, 210, 0.4)',
            letterSpacing: 0.5,
            textTransform: 'uppercase',
        },
        fundraiseLabel: {
            fontSize: 11,
            fontWeight: '600',
            color: NOTION.accent,
            letterSpacing: 0.8,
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
        titleCentered: {
            color: '#FFFFFF',
        },
        titleUnreleased: {
            color: 'rgba(180, 190, 210, 0.5)',
        },
        description: {
            fontSize: 13,
            color: 'rgba(200, 210, 230, 0.5)',
            lineHeight: 18,
            marginBottom: 12,
        },
        descriptionUnreleased: {
            color: 'rgba(160, 170, 190, 0.3)',
        },
        accentLine: {
            height: 1,
            backgroundColor: 'rgba(160, 180, 220, 0.2)',
        },
        accentLineCentered: {
            backgroundColor: 'rgba(180, 190, 240, 0.35)',
        },
        accentLineFeatured: {
            backgroundColor: 'rgba(155, 166, 144, 0.45)',
        },
        progressBarContainer: {
            marginBottom: 8,
        },
        progressBarTrack: {
            height: 4,
            backgroundColor: 'rgba(180, 190, 210, 0.12)',
            borderRadius: 2,
            overflow: 'hidden' as const,
        },
        progressBarFill: {
            height: '100%' as const,
            backgroundColor: NOTION.accent,
            borderRadius: 2,
        },
        progressText: {
            fontSize: 10,
            color: 'rgba(180, 190, 210, 0.5)',
            marginTop: 4,
        },
        queuedGoalText: {
            fontSize: 10,
            color: 'rgba(180, 190, 210, 0.35)',
            marginBottom: 8,
            fontStyle: 'italic' as const,
        },
        releaseDateText: {
            fontSize: 10,
            color: 'rgba(180, 190, 210, 0.3)',
            marginTop: 4,
            textAlign: 'right',
        },
        depthGlow: {
            position: 'absolute',
            top: -8,
            left: -12,
            right: -12,
            bottom: -14,
            zIndex: -1,
        },
        depthGlowGradient: {
            flex: 1,
            borderRadius: 24,
        },
    });
