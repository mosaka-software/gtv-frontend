import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.black,
            justifyContent: 'center',
            alignItems: 'center',
        },
        video: {
            width: '100%',
            height: '100%',
        },
        loadingContainer: {
            ...StyleSheet.absoluteFillObject,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },
        errorContainer: {
            ...StyleSheet.absoluteFillObject,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: NOTION.black,
            padding: 20,
        },
        errorText: {
            color: NOTION.white,
            fontSize: 16,
            textAlign: 'center',
            marginBottom: 16,
        },
        retryButton: {
            paddingHorizontal: 24,
            paddingVertical: 12,
            backgroundColor: NOTION.white,
            borderRadius: 8,
        },
        retryButtonText: {
            color: NOTION.black,
            fontSize: 14,
            fontWeight: '600',
        },
    });
