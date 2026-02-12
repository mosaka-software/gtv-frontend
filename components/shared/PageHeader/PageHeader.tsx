import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { makeStyles } from './PageHeader.styles';
import type { PageHeaderProps } from './PageHeader.types';

const ICON_COLOR = '#F0ECE5';

const PageHeader: React.FC<PageHeaderProps> = ({ title, onBackPress }) => {
    const styles = makeStyles();

    return (
        <View style={styles.container}>
            <Pressable
                onPress={onBackPress}
                style={styles.backButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Go back"
            >
                <MaterialIcons name="chevron-left" size={28} color={ICON_COLOR} />
            </Pressable>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.placeholder} />
        </View>
    );
};

export default PageHeader;
