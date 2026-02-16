import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles/colors';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: NOTION.background,
        },
        backgroundVideo: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
        },
        overlay: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
        },
        content: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 32,
        },
        brandText: {
            fontSize: 48,
            fontWeight: '300',
            letterSpacing: 6,
            color: NOTION.accent,
            textAlign: 'center',
        },
        bottomSection: {
            paddingHorizontal: 40,
            paddingBottom: 40,
            alignItems: 'center',
        },
        createAccountButton: {
            borderWidth: 1,
            borderColor: NOTION.accent,
            borderRadius: 999,
            paddingVertical: 16,
            paddingHorizontal: 48,
            backgroundColor: 'transparent',
            alignItems: 'center',
            width: '100%',
        },
        createAccountButtonPressed: {
            backgroundColor: 'rgba(155, 166, 144, 0.15)',
        },
        createAccountText: {
            fontSize: 17,
            fontWeight: '400',
            color: NOTION.accent,
        },
        signInButton: {
            marginTop: 20,
            paddingVertical: 12,
        },
        signInButtonPressed: {
            opacity: 0.6,
        },
        signInText: {
            fontSize: 17,
            fontWeight: '400',
            color: NOTION.accent,
        },
    });
