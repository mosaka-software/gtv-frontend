import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { makeStyles } from './SegmentedControl.styles';
import type { SegmentedControlProps } from './SegmentedControl.types';

const SegmentedControl: React.FC<SegmentedControlProps> = ({
    options,
    selectedIndex,
    onChange,
    label,
}) => {
    const styles = makeStyles();

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={styles.segmentContainer}>
                {options.map((option, index) => {
                    const isSelected = index === selectedIndex;
                    return (
                        <Pressable
                            key={option}
                            style={[
                                styles.segment,
                                isSelected && styles.segmentSelected,
                            ]}
                            onPress={() => onChange(index)}
                        >
                            <Text
                                style={[
                                    styles.segmentText,
                                    isSelected && styles.segmentTextSelected,
                                ]}
                            >
                                {option}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
};

export default SegmentedControl;
