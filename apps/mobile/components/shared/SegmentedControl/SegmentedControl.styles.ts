import { StyleSheet } from 'react-native';
import { NOTION } from '@/styles';

export const makeStyles = () =>
    StyleSheet.create({
        container: {
            marginBottom: 16,
        },
        label: {
            fontSize: 14,
            fontWeight: '500',
            color: NOTION.text,
            marginBottom: 8,
        },
        segmentContainer: {
            flexDirection: 'row',
            backgroundColor: NOTION.backgroundSecondary,
            borderRadius: 8,
            padding: 4,
        },
        segment: {
            flex: 1,
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 6,
            alignItems: 'center',
            justifyContent: 'center',
        },
        segmentSelected: {
            backgroundColor: NOTION.white,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
            elevation: 2,
        },
        segmentText: {
            fontSize: 14,
            fontWeight: '500',
            color: NOTION.textSecondary,
        },
        segmentTextSelected: {
            color: NOTION.text,
        },
    });
