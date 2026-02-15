import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles/colors';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.background,
        },
        content: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 24,
        },
        title: {
            fontSize: 28,
            fontWeight: '700',
            color: NOTION.text,
            marginBottom: 12,
        },
        subtitle: {
            fontSize: 15,
            color: NOTION.textSecondary,
            textAlign: 'center',
            marginBottom: 40,
            lineHeight: 22,
        },
        button: {
            backgroundColor: NOTION.accent,
            paddingVertical: 16,
            paddingHorizontal: 32,
            borderRadius: 12,
            alignItems: 'center',
            minWidth: 220,
        },
        buttonPressed: {
            backgroundColor: NOTION.accentHover,
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            color: NOTION.background,
        },
        statusContainer: {
            alignItems: 'center',
        },
        statusIcon: {
            fontSize: 40,
            marginBottom: 12,
        },
        statusText: {
            fontSize: 17,
            fontWeight: '600',
            color: NOTION.accent,
            marginBottom: 4,
        },
        statusSubtext: {
            fontSize: 14,
            color: NOTION.textSecondary,
        },
        footer: {
            paddingHorizontal: 24,
            paddingBottom: 32,
            alignItems: 'center',
        },
        signOutButton: {
            paddingVertical: 12,
        },
        signOutButtonPressed: {
            opacity: 0.5,
        },
        signOutText: {
            fontSize: 15,
            color: NOTION.textSecondary,
        },
    });
