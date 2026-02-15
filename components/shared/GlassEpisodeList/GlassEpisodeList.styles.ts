import { Dimensions, StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CARD_HEIGHT = 180;
export const CARD_SPACING = 16;
export const SNAP_INTERVAL = CARD_HEIGHT + CARD_SPACING;
export const FILM_RAIL_WIDTH = 28;
export const SPROCKET_WIDTH = 8;
export const SPROCKET_HEIGHT = 12;
export const SPROCKET_INTERVAL = 30;

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        filmStripContainer: {
            flex: 1,
            flexDirection: 'row',
        },
        filmRail: {
            width: FILM_RAIL_WIDTH,
            backgroundColor: '#1A1510',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 4,
        },
        sprocketHole: {
            width: SPROCKET_WIDTH,
            height: SPROCKET_HEIGHT,
            borderRadius: 2,
            backgroundColor: '#0A0A08',
            marginBottom: SPROCKET_INTERVAL - SPROCKET_HEIGHT,
        },
        coverFlowArea: {
            flex: 1,
        },
        scrollContent: {
            // Top/bottom padding so the first/last card can center
            paddingTop: (SCREEN_HEIGHT * 0.4 - CARD_HEIGHT) / 2,
            paddingBottom: (SCREEN_HEIGHT * 0.4 - CARD_HEIGHT) / 2,
            paddingHorizontal: 8,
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
