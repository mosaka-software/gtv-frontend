import React, { useState, useRef, useCallback } from 'react';
import {
    View,
    Text,
    Pressable,
    ScrollView,
    Modal,
} from 'react-native';
import { makeStyles } from './Dropdown.styles';
import type { DropdownProps } from './Dropdown.types';

interface TriggerLayout {
    x: number;
    y: number;
    width: number;
    height: number;
}

const Dropdown: React.FC<DropdownProps> = ({
    label,
    placeholder = 'Select...',
    value,
    options,
    onChange,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [triggerLayout, setTriggerLayout] = useState<TriggerLayout | null>(null);
    const triggerRef = useRef<View>(null);
    const styles = makeStyles();

    const selectedOption = options.find((opt) => opt.value === value);
    const displayText = selectedOption?.label;

    const measureTrigger = useCallback(() => {
        if (triggerRef.current) {
            triggerRef.current.measureInWindow((x, y, width, height) => {
                setTriggerLayout({ x, y, width, height });
                setIsOpen(true);
            });
        }
    }, []);

    const handleSelect = (optionValue: string) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View ref={triggerRef} collapsable={false}>
                <Pressable
                    style={[styles.trigger, isOpen && styles.triggerOpen]}
                    onPress={measureTrigger}
                >
                    <Text
                        style={
                            displayText
                                ? styles.triggerText
                                : styles.triggerPlaceholder
                        }
                    >
                        {displayText || placeholder}
                    </Text>
                    <Text style={[styles.arrow, isOpen && styles.arrowOpen]}>
                        ▼
                    </Text>
                </Pressable>
            </View>

            <Modal
                visible={isOpen}
                transparent
                animationType="none"
                onRequestClose={() => setIsOpen(false)}
            >
                <Pressable
                    style={styles.backdrop}
                    onPress={() => setIsOpen(false)}
                >
                    {triggerLayout && (
                        <View
                            style={[
                                styles.dropdownContainer,
                                {
                                    top: triggerLayout.y,
                                    left: triggerLayout.x,
                                    width: triggerLayout.width,
                                },
                            ]}
                            pointerEvents="box-none"
                        >
                            <View style={[styles.trigger, styles.triggerOpen]}>
                                <Text
                                    style={
                                        displayText
                                            ? styles.triggerText
                                            : styles.triggerPlaceholder
                                    }
                                >
                                    {displayText || placeholder}
                                </Text>
                                <Text style={[styles.arrow, styles.arrowOpen]}>
                                    ▼
                                </Text>
                            </View>
                            <View style={styles.optionsList}>
                                <ScrollView
                                    style={styles.scrollView}
                                    nestedScrollEnabled
                                >
                                    {options.map((option, index) => (
                                        <Pressable
                                            key={option.value}
                                            style={[
                                                styles.optionItem,
                                                option.value === value &&
                                                    styles.optionItemSelected,
                                                index === options.length - 1 &&
                                                    styles.optionItemLast,
                                            ]}
                                            onPress={() =>
                                                handleSelect(option.value)
                                            }
                                        >
                                            <Text
                                                style={[
                                                    styles.optionText,
                                                    option.value === value &&
                                                        styles.optionTextSelected,
                                                ]}
                                            >
                                                {option.label}
                                            </Text>
                                        </Pressable>
                                    ))}
                                </ScrollView>
                            </View>
                        </View>
                    )}
                </Pressable>
            </Modal>
        </View>
    );
};

export default Dropdown;
