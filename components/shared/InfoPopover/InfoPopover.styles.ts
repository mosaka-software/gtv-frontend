import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 40,
        },
        content: {
            backgroundColor: NOTION.background,
            borderRadius: 12,
            padding: 32,
            alignItems: 'center',
            width: '100%',
            maxWidth: 320,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 8,
        },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: NOTION.text,
            textAlign: 'center',
            marginBottom: 8,
        },
        subtitle: {
            fontSize: 16,
            color: NOTION.textSecondary,
            textAlign: 'center',
            marginBottom: 24,
        },
        button: {
            backgroundColor: NOTION.accent,
            paddingVertical: 12,
            paddingHorizontal: 32,
            borderRadius: 8,
        },
        buttonPressed: {
            backgroundColor: NOTION.accentHover,
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            color: NOTION.white,
        },
    });
