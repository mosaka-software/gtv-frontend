import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.background,
        },
        ambientGlow: {
            ...StyleSheet.absoluteFillObject,
            zIndex: 0,
        },
        floatingBackButton: {
            position: 'absolute',
            top: 56,
            left: 12,
            zIndex: 10,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        floatingShareButton: {
            position: 'absolute',
            top: 56,
            right: 12,
            zIndex: 10,
        },
        offscreen: {
            position: 'absolute',
            left: -9999,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        errorContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 16,
        },
        errorText: {
            fontSize: 16,
            color: NOTION.textSecondary,
            textAlign: 'center',
        },
        tabContent: {
            flex: 1,
        },
        episodeList: {
            flex: 1,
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
        tabLabel: {
            fontSize: 14,
            fontWeight: '500',
            color: NOTION.text,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
        },
    });
