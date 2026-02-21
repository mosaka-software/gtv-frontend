import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles/colors';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.background,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
        },
        backButton: {
            padding: 8,
        },
        backText: {
            fontSize: 28,
            color: NOTION.text,
        },
        content: {
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 40,
        },
        title: {
            fontSize: 26,
            fontWeight: '700',
            color: NOTION.text,
            marginBottom: 24,
        },
        paragraph: {
            fontSize: 16,
            lineHeight: 24,
            color: NOTION.textSecondary,
            marginBottom: 20,
        },
        footer: {
            paddingHorizontal: 24,
            paddingBottom: 32,
        },
        continueButton: {
            backgroundColor: NOTION.accent,
            paddingVertical: 18,
            borderRadius: 12,
            alignItems: 'center',
        },
        continueButtonPressed: {
            backgroundColor: NOTION.accentHover,
        },
        continueButtonText: {
            fontSize: 17,
            fontWeight: '600',
            color: NOTION.background,
        },
    });
