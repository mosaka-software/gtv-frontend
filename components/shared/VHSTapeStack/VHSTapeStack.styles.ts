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
            alignItems: 'center',
            paddingHorizontal: 24,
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
        featuredTapeWrapper: {
            width: '100%',
        },
        glowLayer: {
            position: 'absolute',
            top: -6,
            left: -6,
            right: -6,
            bottom: -6,
            borderRadius: 12,
            backgroundColor: NOTION.accent,
        },
        collectionSection: {
            paddingHorizontal: 28,
            paddingTop: 12,
        },
        collectionLabel: {
            fontSize: 10,
            fontWeight: '700',
            color: NOTION.textSecondary,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 16,
            textAlign: 'center',
        },
        stackedTape: {
            // individual overrides applied inline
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
