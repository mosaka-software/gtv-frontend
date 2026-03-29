import { StyleSheet } from 'react-native';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            ...StyleSheet.absoluteFillObject,
            justifyContent: 'flex-end',
        },
        overlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playPauseButton: {
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playIcon: {
            marginLeft: 4, // Visually center the play triangle
        },
        bottomControls: {
            paddingHorizontal: 16,
            paddingBottom: 32,
            paddingTop: 16,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },
        slider: {
            width: '100%',
            height: 40,
        },
        timeContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 4,
        },
        timeText: {
            fontSize: 12,
            color: '#fff',
            fontVariant: ['tabular-nums'],
        },
        bufferingOverlay: {
            ...StyleSheet.absoluteFillObject,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
        },
    });
