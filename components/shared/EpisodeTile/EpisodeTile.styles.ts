import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            paddingVertical: 16,
            paddingHorizontal: 20,
            alignItems: 'center',
            backgroundColor: NOTION.background,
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
            marginBottom: 5,
        },
        description: {
            fontSize: 13,
            color: NOTION.textSecondary,
            lineHeight: 18,
        },
        actionContainer: {
            marginLeft: 16,
            alignItems: 'flex-end',
        },
        watchButton: {
            backgroundColor: 'transparent',
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: NOTION.accent,
        },
        watchButtonText: {
            color: NOTION.accent,
            fontSize: 13,
            fontWeight: '600',
            letterSpacing: 0.3,
        },
        buyButton: {
            backgroundColor: '#220369',
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: NOTION.accent,
        },
        buyButtonText: {
            color: NOTION.accent,
            fontSize: 13,
            fontWeight: '600',
            letterSpacing: 0.3,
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
            backgroundColor: 'transparent',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: NOTION.border,
        },
        unreleasedText: {
            color: NOTION.textSecondary,
            fontSize: 12,
            fontWeight: '400',
        },
        releaseDateLabel: {
            marginTop: 4,
            fontSize: 11,
            color: NOTION.textSecondary,
        },
    });
