import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        modal: {
            flex: 1,
            backgroundColor: NOTION.black,
        },
        container: {
            flex: 1,
        },
        closeButton: {
            position: 'absolute',
            top: 60,
            left: 20,
            zIndex: 10,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
        },
    });
