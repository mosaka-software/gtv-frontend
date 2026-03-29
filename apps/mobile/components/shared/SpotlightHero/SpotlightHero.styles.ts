import { Dimensions, StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

const { width } = Dimensions.get('window');
const HERO_HEIGHT = width * 0.7;

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            width: '100%',
            height: HERO_HEIGHT,
            backgroundColor: NOTION.background,
        },
        thumbnail: {
            width: '100%',
            height: '100%',
        },
        gradientOverlay: {
            ...StyleSheet.absoluteFillObject,
        },
        overlay: {
            ...StyleSheet.absoluteFillObject,
            justifyContent: 'center',
            alignItems: 'center',
        },
        playButton: {
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderColor: 'rgba(255, 255, 255, 0.8)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playButtonPressed: {
            borderColor: 'rgba(255, 255, 255, 0.4)',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
        },
        playIcon: {
            fontSize: 26,
            color: 'rgba(255, 255, 255, 0.9)',
            marginLeft: 4,
        },
        textContainer: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingHorizontal: 20,
            paddingBottom: 20,
            paddingTop: 40,
        },
        title: {
            fontSize: 28,
            fontWeight: '700',
            color: NOTION.white,
            marginBottom: 6,
            letterSpacing: -0.5,
        },
        description: {
            fontSize: 14,
            color: 'rgba(255, 255, 255, 0.6)',
            lineHeight: 20,
        },
        placeholderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#0A0A0A',
        },
        placeholderText: {
            fontSize: 14,
            color: NOTION.textSecondary,
        },
    });
