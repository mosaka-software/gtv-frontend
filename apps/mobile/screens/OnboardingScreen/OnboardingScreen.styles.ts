import { StyleSheet } from 'react-native';

export const makeStyles = () =>
    StyleSheet.create({
        backgroundImage: {
            flex: 1,
        },
        container: {
            flex: 1,
        },
        header: {
            paddingHorizontal: 16,
            paddingVertical: 12,
        },
        content: {
            flex: 1,
            paddingHorizontal: 36,
            paddingTop: 60,
        },
        typewriterText: {
            fontSize: 22,
            fontWeight: '300',
            letterSpacing: 0.5,
            lineHeight: 32,
            color: '#FFFFFF',
            marginBottom: 40,
        },
        glassCard: {
            borderRadius: 20,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.15)',
            borderTopColor: 'rgba(255, 255, 255, 0.25)',
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            overflow: 'hidden',
            marginBottom: 32,
        },
        glassGradient: {
            ...StyleSheet.absoluteFillObject,
            borderRadius: 20,
        },
        input: {
            width: '100%',
            paddingVertical: 18,
            paddingHorizontal: 20,
            fontSize: 16,
            fontWeight: '300',
            letterSpacing: 0.5,
            color: '#FFFFFF',
            backgroundColor: 'transparent',
        },
        footer: {
            paddingHorizontal: 36,
            paddingBottom: 32,
        },
        continueButton: {
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.25)',
            borderRadius: 999,
            paddingVertical: 17,
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
        },
        continueButtonPressed: {
            backgroundColor: 'rgba(255, 255, 255, 0.25)',
            borderColor: 'rgba(255, 255, 255, 0.4)',
        },
        continueButtonDisabled: {
            opacity: 0.4,
        },
        continueButtonText: {
            fontSize: 16,
            fontWeight: '400',
            letterSpacing: 1,
            color: '#FFFFFF',
        },
    });
