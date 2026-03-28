import { StyleSheet } from 'react-native';

export const makeStyles = (size: number) =>
    StyleSheet.create({
        button: {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
            justifyContent: 'center',
            alignItems: 'center',
        },
    });
