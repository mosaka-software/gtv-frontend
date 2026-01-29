import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            marginBottom: 16,
        },
        label: {
            fontSize: 14,
            fontWeight: '500',
            color: NOTION.text,
            marginBottom: 8,
        },
        pickerButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: NOTION.white,
            borderWidth: 1,
            borderColor: NOTION.border,
            borderRadius: 8,
            paddingVertical: 12,
            paddingHorizontal: 16,
        },
        icon: {
            marginRight: 12,
        },
        valueText: {
            fontSize: 14,
            color: NOTION.text,
            flex: 1,
        },
        placeholderText: {
            fontSize: 14,
            color: NOTION.textSecondary,
            flex: 1,
        },
        pickerContainer: {
            backgroundColor: NOTION.backgroundSecondary,
            borderRadius: 12,
            marginTop: 8,
            borderWidth: 1,
            borderColor: NOTION.border,
            overflow: 'hidden',
        },
        picker: {
            height: 200,
        },
    });
