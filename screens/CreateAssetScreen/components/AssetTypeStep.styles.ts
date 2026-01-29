import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        title: {
            fontSize: 24,
            fontWeight: '700',
            color: NOTION.text,
            marginBottom: 24,
        },
        row: {
            backgroundColor: NOTION.background,
            borderWidth: 1,
            borderColor: NOTION.border,
            borderRadius: 8,
            padding: 16,
            marginBottom: 12,
        },
        rowSelected: {
            borderColor: NOTION.accent,
            backgroundColor: '#F0F7FF',
        },
        rowTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: NOTION.text,
            marginBottom: 4,
        },
        rowTitleSelected: {
            color: NOTION.accent,
        },
        rowDescription: {
            fontSize: 14,
            color: NOTION.textSecondary,
            lineHeight: 20,
        },
        rowDisabled: {
            opacity: 0.5,
        },
        comingSoonBadge: {
            position: 'absolute',
            top: 12,
            right: 12,
            backgroundColor: NOTION.backgroundSecondary,
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 4,
        },
        comingSoonText: {
            fontSize: 10,
            fontWeight: '600',
            color: NOTION.textSecondary,
            textTransform: 'uppercase',
        },
    });
