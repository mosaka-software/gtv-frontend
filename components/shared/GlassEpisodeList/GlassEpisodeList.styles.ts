import { Dimensions, StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CARD_HEIGHT = 180;
export const CARD_SPACING = 16;
export const SNAP_INTERVAL = CARD_HEIGHT + CARD_SPACING;

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        scrollContent: {
            paddingTop: (SCREEN_HEIGHT * 0.4 - CARD_HEIGHT) / 2,
            paddingBottom: (SCREEN_HEIGHT * 0.4 - CARD_HEIGHT) / 2,
            paddingHorizontal: 20,
        },
        cardWrapper: {
            height: CARD_HEIGHT,
            marginBottom: CARD_SPACING,
            justifyContent: 'center',
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 32,
        },
        emptyText: {
            fontSize: 15,
            color: NOTION.textSecondary,
            textAlign: 'center',
            letterSpacing: 0.3,
        },
    });
