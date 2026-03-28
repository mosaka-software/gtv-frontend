import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 16,
        },
        checkbox: {
            width: 20,
            height: 20,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: NOTION.border,
            backgroundColor: NOTION.white,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
        },
        checkboxChecked: {
            backgroundColor: NOTION.accent,
            borderColor: NOTION.accent,
        },
        checkmark: {
            color: NOTION.white,
            fontSize: 12,
            fontWeight: '700',
        },
        label: {
            fontSize: 14,
            color: NOTION.text,
            flex: 1,
        },
        containerDisabled: {
            opacity: 0.5,
        },
        checkboxDisabled: {
            borderColor: NOTION.border,
            backgroundColor: NOTION.white,
        },
        labelDisabled: {
            color: NOTION.textSecondary,
        },
        disabledHintRow: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            marginLeft: 32,
            marginTop: -8,
            marginBottom: 16,
        },
        infoIcon: {
            fontSize: 14,
            color: NOTION.accent,
            marginRight: 6,
        },
        disabledHint: {
            fontSize: 12,
            color: NOTION.textSecondary,
        },
        disabledHintTappable: {
            color: NOTION.accent,
            textDecorationLine: 'underline' as const,
        },
    });
