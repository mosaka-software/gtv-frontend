import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        tabHeader: {
            flexDirection: 'row',
            borderBottomWidth: 1,
            borderBottomColor: NOTION.border,
        },
        tab: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 12,
        },
        tabActive: {
            borderBottomWidth: 2,
            borderBottomColor: NOTION.text,
        },
        tabIcon: {
            fontSize: 20,
        },
        tabIconActive: {
            opacity: 1,
        },
        tabIconInactive: {
            opacity: 0.5,
        },
        pagerView: {
            flex: 1,
        },
        pageContainer: {
            flex: 1,
        },
    });
