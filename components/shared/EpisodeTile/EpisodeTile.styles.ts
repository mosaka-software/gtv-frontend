import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderBottomWidth: 1,
            borderBottomColor: NOTION.border,
            alignItems: 'center',
        },
        pressed: {
            backgroundColor: NOTION.backgroundSecondary,
        },
        content: {
            flex: 1,
        },
        title: {
            fontSize: 16,
            fontWeight: '500',
            color: NOTION.text,
            marginBottom: 4,
        },
        description: {
            fontSize: 14,
            color: NOTION.textSecondary,
        },
        actionContainer: {
            marginLeft: 12,
            alignItems: 'flex-end',
        },
        watchButton: {
            backgroundColor: NOTION.accent,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 6,
        },
        watchButtonText: {
            color: '#FFFFFF',
            fontSize: 14,
            fontWeight: '600',
        },
        buyButton: {
            backgroundColor: '#10B981',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 6,
        },
        buyButtonText: {
            color: '#FFFFFF',
            fontSize: 14,
            fontWeight: '600',
        },
        unreleasedPill: {
            backgroundColor: NOTION.backgroundSecondary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: NOTION.border,
        },
        unreleasedText: {
            color: NOTION.textSecondary,
            fontSize: 12,
            fontWeight: '500',
        },
        releaseDateLabel: {
            marginTop: 4,
            fontSize: 11,
            color: NOTION.textSecondary,
        },
    });
