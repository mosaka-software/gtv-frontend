import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        tabHeader: {
            flexDirection: 'row',
            backgroundColor: NOTION.background,
            paddingTop: 4,
        },
        tab: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 14,
            position: 'relative',
            overflow: 'visible',
        },
        tabActive: {
            borderBottomWidth: 2,
            borderBottomColor: NOTION.accent,
        },
        tabGlow: {
            position: 'absolute',
            width: 60,
            height: 24,
            borderRadius: 12,
            backgroundColor: NOTION.accent,
            opacity: 0.12,
            shadowColor: NOTION.accent,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 16,
        },
        tabIcon: {
            fontSize: 20,
        },
        tabIconActive: {
            opacity: 1,
        },
        tabIconInactive: {
            opacity: 0.4,
        },
        pagerView: {
            flex: 1,
        },
        pageContainer: {
            flex: 1,
        },
    });
