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
        letterRow: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'baseline',
        },
        title: {
            fontSize: 74,
            textAlign: 'center',
        },
        titleFont: {
            fontFamily: 'Anton_400Regular',
        },
        bottomSection: {
            paddingHorizontal: 32,
            paddingBottom: 40,
            alignItems: 'center',
            gap: 14,
        },
        buttonWrapper: {
            width: '100%',
        },
        buttonPressed: {
            opacity: 0.75,
        },
        // "Create account" — solid diamond gradient fill, dark text
        primaryButton: {
            width: '100%',
            borderRadius: 999,
            paddingVertical: 18,
            alignItems: 'center',
            justifyContent: 'center',
        },
        createAccountText: {
            fontSize: 17,
            fontWeight: '700',
            color: '#1C2830',
            letterSpacing: 0.5,
        },
        // "Sign in" — diamond gradient as 1.5px border, dark blurred interior
        secondaryButtonOuter: {
            width: '100%',
            borderRadius: 999,
            padding: 1.5,
        },
        secondaryButtonInner: {
            borderRadius: 999,
            paddingVertical: 17,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
        },
        signInText: {
            fontSize: 17,
            fontWeight: '500',
            color: '#D8E4EC',
            letterSpacing: 0.5,
        },
    });
