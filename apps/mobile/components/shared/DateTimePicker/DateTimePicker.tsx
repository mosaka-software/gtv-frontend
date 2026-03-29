import React from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { NOTION } from '@/styles';
import { makeStyles } from './DateTimePicker.styles';
import { useDateTimePicker } from './useDateTimePicker';
import type { DateTimePickerProps } from './DateTimePicker.types';

const DateTimePicker: React.FC<DateTimePickerProps> = ({
    label,
    value,
    onChange,
    placeholder = 'Select date and time...',
}) => {
    const styles = makeStyles();
    const {
        showDatePicker,
        showTimePicker,
        tempDate,
        formatDateTime,
        handleDateChange,
        handleTimeChange,
        handlePress,
    } = useDateTimePicker({ value, onChange });

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <Pressable style={styles.pickerButton} onPress={handlePress}>
                <Feather
                    name="calendar"
                    size={20}
                    color={NOTION.textSecondary}
                    style={styles.icon}
                />
                <Text style={value ? styles.valueText : styles.placeholderText}>
                    {value ? formatDateTime(value) : placeholder}
                </Text>
            </Pressable>

            {showDatePicker && (
                <View style={styles.pickerContainer}>
                    <RNDateTimePicker
                        value={tempDate}
                        mode={Platform.OS === 'ios' ? 'datetime' : 'date'}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={handleDateChange}
                        minimumDate={new Date()}
                        themeVariant="light"
                        textColor={NOTION.text}
                        style={styles.picker}
                    />
                </View>
            )}

            {showTimePicker && Platform.OS === 'android' && (
                <View style={styles.pickerContainer}>
                    <RNDateTimePicker
                        value={tempDate}
                        mode="time"
                        display="default"
                        onChange={handleTimeChange}
                        themeVariant="light"
                        textColor={NOTION.text}
                        style={styles.picker}
                    />
                </View>
            )}
        </View>
    );
};

export default DateTimePicker;
