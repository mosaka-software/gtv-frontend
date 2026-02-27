import { Dimensions, StyleSheet } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const makeStyles = () =>
  StyleSheet.create({
    heroImage: {
      width: '100%',
      height: SCREEN_HEIGHT * 0.75,
      justifyContent: 'flex-end',
    },
    gradient: {
      ...StyleSheet.absoluteFillObject,
    },
    heroContent: {
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingBottom: 40,
    },
    pillContainer: {
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.5)',
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 5,
      marginBottom: 16,
    },
    pillText: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '500',
      letterSpacing: 0.5,
    },
    title: {
      color: '#fff',
      fontSize: 36,
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 1,
      textTransform: 'uppercase',
      lineHeight: 42,
      marginBottom: 24,
    },
    playButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#fff',
      borderRadius: 28,
      paddingHorizontal: 40,
      paddingVertical: 14,
      gap: 6,
    },
    playText: {
      color: '#000',
      fontSize: 18,
      fontWeight: '700',
    },
  });
