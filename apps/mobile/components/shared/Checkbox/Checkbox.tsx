import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { makeStyles } from './Checkbox.styles';
import type { CheckboxProps } from './Checkbox.types';

const Checkbox: React.FC<CheckboxProps> = ({ isChecked, onToggle, label, disabled, disabledHint, onDisabledHintPress }) => {
    const styles = makeStyles();

    return (
        <View>
            <Pressable
                style={[styles.container, disabled && styles.containerDisabled]}
                onPress={disabled ? undefined : onToggle}
            >
                <View style={[styles.checkbox, isChecked && styles.checkboxChecked, disabled && styles.checkboxDisabled]}>
                    {isChecked && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
            </Pressable>
            {disabled && disabledHint && (
                <Pressable
                    style={styles.disabledHintRow}
                    onPress={onDisabledHintPress}
                    disabled={!onDisabledHintPress}
                >
                    {onDisabledHintPress && <Text style={styles.infoIcon}>ⓘ</Text>}
                    <Text style={[styles.disabledHint, onDisabledHintPress && styles.disabledHintTappable]}>
                        {disabledHint}
                    </Text>
                </Pressable>
            )}
        </View>
    );
};

export default Checkbox;
