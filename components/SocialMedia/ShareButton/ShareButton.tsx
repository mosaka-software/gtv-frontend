import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Pressable } from 'react-native';
import { makeStyles } from './ShareButton.styles';
import type { ShareButtonProps } from './ShareButton.types';

const ShareButton: React.FC<ShareButtonProps> = ({
    onPress,
    size = 40,
    style,
    accessibilityLabel = 'Share',
}) => {
    const styles = makeStyles(size);

    return (
        <Pressable
            onPress={onPress}
            style={[styles.button, style]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
        >
            <MaterialIcons name="ios-share" size={Math.round(size * 0.55)} color="#F0ECE5" />
        </Pressable>
    );
};

export default ShareButton;
