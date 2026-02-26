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
            alignItems: 'center',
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
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: 'rgba(255,255,255,0.25)',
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
            borderColor: 'rgba(255,255,255,0.12)',
        },
        createAccountText: {
            fontSize: 17,
            fontWeight: '600',
            color: '#B8ACA0',
            letterSpacing: 0.5,
        },
        signInText: {
            fontSize: 17,
            fontWeight: '500',
            color: '#9098A8',
            letterSpacing: 0.5,
        },
    });
