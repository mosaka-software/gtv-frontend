import { useState } from 'react';
import { Platform } from 'react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

interface UseDateTimePickerOptions {
    value: Date | null;
    onChange: (date: Date) => void;
}

export const useDateTimePicker = ({
    value,
    onChange,
}: UseDateTimePickerOptions) => {
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [tempDate, setTempDate] = useState<Date>(value || new Date());

    const formatDateTime = (date: Date): string => {
        return date.toLocaleString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const handleDateChange = (
        event: DateTimePickerEvent,
        selectedDate?: Date
    ) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (event.type === 'set' && selectedDate) {
            setTempDate(selectedDate);
            if (Platform.OS === 'android') {
                setShowTimePicker(true);
            } else {
                onChange(selectedDate);
            }
        }
    };

    const handleTimeChange = (
        event: DateTimePickerEvent,
        selectedTime?: Date
    ) => {
        setShowTimePicker(false);

        if (event.type === 'set' && selectedTime) {
            const finalDate = new Date(tempDate);
            finalDate.setHours(selectedTime.getHours());
            finalDate.setMinutes(selectedTime.getMinutes());
            onChange(finalDate);
        }
    };

    const handlePress = () => {
        setTempDate(value || new Date());
        setShowDatePicker(true);
    };

    return {
        showDatePicker,
        showTimePicker,
        tempDate,
        formatDateTime,
        handleDateChange,
        handleTimeChange,
        handlePress,
    };
};
