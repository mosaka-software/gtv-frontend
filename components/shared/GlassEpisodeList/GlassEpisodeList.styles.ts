import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        scrollContent: {
            paddingBottom: 40,
        },
        featuredSection: {
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 8,
        },
        featuredLabel: {
            fontSize: 10,
            fontWeight: '700',
            color: NOTION.accent,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 12,
        },
        featuredPaneWrapper: {
            // wrapper for glow positioning
        },
        glowLayer: {
            position: 'absolute',
            top: -4,
            left: -4,
            right: -4,
            bottom: -4,
            borderRadius: 20,
            borderWidth: 1.5,
            borderColor: NOTION.accent,
            backgroundColor: 'transparent',
        },
        listSection: {
            paddingHorizontal: 20,
            paddingTop: 12,
            gap: 12,
        },
        dividerLabel: {
            fontSize: 10,
            fontWeight: '700',
            color: NOTION.textSecondary,
            letterSpacing: 2,
            textTransform: 'uppercase',
            textAlign: 'center',
            marginBottom: 4,
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 32,
        },
        emptyText: {
            fontSize: 15,
            color: NOTION.textSecondary,
            textAlign: 'center',
            letterSpacing: 0.3,
        },
    });
