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
            numberOfLines: 2,
        },
    });
