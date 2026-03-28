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
        dropdownWrapper: {
            position: 'relative',
            zIndex: 1,
        },
        trigger: {
            backgroundColor: NOTION.backgroundSecondary,
            borderWidth: 1,
            borderColor: NOTION.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 14,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        triggerOpen: {
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            borderBottomWidth: 0,
        },
        triggerText: {
            fontSize: 14,
            color: NOTION.text,
        },
        triggerPlaceholder: {
            fontSize: 14,
            color: NOTION.textSecondary,
        },
        arrow: {
            fontSize: 10,
            color: NOTION.textSecondary,
            transform: [{ rotate: '0deg' }],
        },
        arrowOpen: {
            transform: [{ rotate: '180deg' }],
        },
        backdrop: {
            flex: 1,
            backgroundColor: 'transparent',
        },
        dropdownContainer: {
            position: 'absolute',
        },
        optionsList: {
            backgroundColor: NOTION.background,
            borderWidth: 1,
            borderTopWidth: 0,
            borderColor: NOTION.border,
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            maxHeight: 200,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
        },
        scrollView: {
            flexGrow: 0,
        },
        optionItem: {
            paddingHorizontal: 12,
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor: NOTION.border,
        },
        optionItemSelected: {
            backgroundColor: NOTION.backgroundSecondary,
        },
        optionItemLast: {
            borderBottomWidth: 0,
        },
        optionText: {
            fontSize: 14,
            color: NOTION.text,
        },
        optionTextSelected: {
            color: NOTION.accent,
            fontWeight: '500',
        },
    });
