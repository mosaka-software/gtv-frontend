import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: NOTION.text,
            marginBottom: 4,
        },
        subtitle: {
            fontSize: 14,
            color: NOTION.textSecondary,
            marginBottom: 24,
        },
        freeLabel: {
            fontSize: 14,
            color: NOTION.textSecondary,
            marginBottom: 16,
        },
        addSeasonLink: {
            marginBottom: 16,
        },
        addSeasonLinkText: {
            fontSize: 14,
            color: NOTION.accent,
            fontWeight: '500',
        },
        newSeasonRow: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: 8,
            marginBottom: 16,
        },
        newSeasonInput: {
            flex: 1,
            fontSize: 14,
            color: NOTION.text,
            borderWidth: 1,
            borderColor: NOTION.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
        },
        newSeasonButton: {
            backgroundColor: NOTION.accent,
            borderRadius: 8,
            paddingHorizontal: 14,
            paddingVertical: 8,
        },
        newSeasonButtonDisabled: {
            opacity: 0.4,
        },
        newSeasonButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: NOTION.background,
        },
        cancelText: {
            fontSize: 14,
            color: NOTION.textSecondary,
        },
    });
