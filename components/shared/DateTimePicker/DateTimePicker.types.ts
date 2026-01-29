export interface DateTimePickerProps {
    label: string;
    value: Date | null;
    onChange: (date: Date) => void;
    placeholder?: string;
}
