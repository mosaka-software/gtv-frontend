import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            width: 400,
            height: 500,
            backgroundColor: NOTION.background,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 32,
        },
        thumbnail: {
            width: 280,
            height: 280,
            borderRadius: 16,
            backgroundColor: NOTION.backgroundSecondary,
        },
        title: {
            fontSize: 22,
            fontWeight: '700',
            color: NOTION.text,
            textAlign: 'center',
            marginTop: 24,
        },
        subtitle: {
            fontSize: 14,
            color: NOTION.textSecondary,
            textAlign: 'center',
            marginTop: 8,
        },
        branding: {
            fontSize: 12,
            fontWeight: '600',
            color: NOTION.accent,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginTop: 24,
        },
    });
