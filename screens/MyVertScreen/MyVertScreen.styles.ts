import { StyleSheet } from 'react-native';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: '#000',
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
            color: '#fff',
            marginBottom: 12,
        },
        subtitle: {
            fontSize: 15,
            color: '#999',
            textAlign: 'center',
            marginBottom: 40,
            lineHeight: 22,
        },
        button: {
            backgroundColor: '#fff',
            paddingVertical: 16,
            paddingHorizontal: 32,
            borderRadius: 12,
            alignItems: 'center',
            minWidth: 220,
        },
        buttonPressed: {
            opacity: 0.7,
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            color: '#000',
        },
    });
