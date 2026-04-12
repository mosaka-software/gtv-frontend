import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles/colors';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.background,
        },
        backgroundVideo: {
            ...StyleSheet.absoluteFillObject,
        },
        overlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
        },
        content: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingTop: 0,
            paddingBottom: '45%',
        },
        // Base title style (no font family — applied before font loads)
        title: {
            fontSize: 88,
            color: '#D8E4EC',
            textShadowColor: 'rgba(220, 236, 248, 0.65)',
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 36,
            textAlign: 'center',
            fontWeight: '900',
        },
        // Applied once Anton font is loaded
        titleFont: {
            fontFamily: 'Anton_400Regular',
            fontWeight: undefined,
        },
        bottomSection: {
            paddingHorizontal: 32,
            paddingBottom: 40,
            alignItems: 'center',
            gap: 14,
        },
        glassButtonWrapper: {
            width: '100%',
            borderRadius: 999,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.55)',
            backgroundColor: 'rgba(255,255,255,0.08)',
        },
        glassButtonPressed: {
            opacity: 0.7,
        },
        glassButton: {
            paddingVertical: 18,
            paddingHorizontal: 48,
            alignItems: 'center',
            justifyContent: 'center',
        },
        signInWrapper: {
            borderColor: 'rgba(255,255,255,0.3)',
            backgroundColor: 'rgba(0,0,0,0.2)',
        },
        createAccountText: {
            fontSize: 17,
            fontWeight: '600',
            color: '#FFFFFF',
            letterSpacing: 0.5,
        },
        signInText: {
            fontSize: 17,
            fontWeight: '500',
            color: '#E0E4EC',
            letterSpacing: 0.5,
        },
    });
