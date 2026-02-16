import { StyleSheet } from 'react-native';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: '#0a0a0f',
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
            color: '#c0c5d0',
            marginBottom: 12,
        },
        subtitle: {
            fontSize: 15,
            color: '#8a8f9a',
            textAlign: 'center',
            marginBottom: 40,
            lineHeight: 22,
        },
        button: {
            backgroundColor: 'rgba(192, 197, 208, 0.15)',
            paddingVertical: 16,
            paddingHorizontal: 32,
            borderRadius: 12,
            alignItems: 'center',
            minWidth: 220,
            borderWidth: 1,
            borderColor: 'rgba(192, 197, 208, 0.2)',
        },
        buttonPressed: {
            backgroundColor: 'rgba(192, 197, 208, 0.25)',
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            color: '#d8dce6',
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
            color: '#c0c5d0',
            marginBottom: 4,
        },
        statusSubtext: {
            fontSize: 14,
            color: '#8a8f9a',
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
            color: '#6a6f7a',
        },
    });
