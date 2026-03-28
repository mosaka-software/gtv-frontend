import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: NOTION.background,
        },
        backButton: {
            padding: 4,
        },
        title: {
            fontSize: 16,
            fontWeight: '500',
            color: NOTION.text,
            letterSpacing: 0.3,
        },
        placeholder: {
            width: 36,
        },
    });
