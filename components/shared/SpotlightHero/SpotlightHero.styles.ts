import { Dimensions, StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

const { width } = Dimensions.get('window');
const HERO_HEIGHT = width * 0.6;

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            width: '100%',
            height: HERO_HEIGHT,
            backgroundColor: NOTION.backgroundSecondary,
        },
        thumbnail: {
            width: '100%',
            height: '100%',
        },
        overlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playButton: {
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playButtonPressed: {
            backgroundColor: 'rgba(255, 255, 255, 0.7)',
        },
        playIcon: {
            fontSize: 28,
            marginLeft: 4,
        },
        textContainer: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: 16,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: NOTION.white,
            marginBottom: 4,
        },
        description: {
            fontSize: 14,
            color: 'rgba(255, 255, 255, 0.8)',
        },
        placeholderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        placeholderText: {
            fontSize: 14,
            color: NOTION.textSecondary,
        },
    });
