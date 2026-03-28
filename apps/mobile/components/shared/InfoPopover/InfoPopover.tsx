import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { makeStyles } from './InfoPopover.styles';
import type { InfoPopoverProps } from './InfoPopover.types';

const InfoPopover: React.FC<InfoPopoverProps> = ({
    visible,
    title,
    subtitle,
    buttonText = 'Got it',
    onDismiss,
}) => {
    const styles = makeStyles();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onDismiss}
        >
            <Pressable style={styles.overlay} onPress={onDismiss}>
                <View
                    style={styles.content}
                    onStartShouldSetResponder={() => true}
                >
                    <Text style={styles.title}>{title}</Text>
                    {subtitle && (
                        <Text style={styles.subtitle}>{subtitle}</Text>
                    )}
                    <Pressable
                        style={({ pressed }) => [
                            styles.button,
                            pressed && styles.buttonPressed,
                        ]}
                        onPress={onDismiss}
                    >
                        <Text style={styles.buttonText}>{buttonText}</Text>
                    </Pressable>
                </View>
            </Pressable>
        </Modal>
    );
};

export default InfoPopover;
