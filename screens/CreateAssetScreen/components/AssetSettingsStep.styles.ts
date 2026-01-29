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
            marginBottom: 8,
        },
        subtitle: {
            fontSize: 14,
            color: NOTION.textSecondary,
            marginBottom: 24,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: NOTION.text,
            marginTop: 24,
            marginBottom: 16,
        },
    });
