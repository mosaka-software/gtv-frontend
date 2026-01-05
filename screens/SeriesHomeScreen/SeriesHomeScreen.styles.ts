import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.background,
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
            fontSize: 16,
            color: NOTION.textSecondary,
            textAlign: 'center',
        },
        tabIcon: {
            fontSize: 24,
        },
    });
