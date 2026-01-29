import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { makeStyles } from './Checkbox.styles';
import type { CheckboxProps } from './Checkbox.types';

const Checkbox: React.FC<CheckboxProps> = ({ isChecked, onToggle, label }) => {
    const styles = makeStyles();

    return (
        <Pressable style={styles.container} onPress={onToggle}>
            <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                {isChecked && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.label}>{label}</Text>
        </Pressable>
    );
};

export default Checkbox;
