export interface CheckboxProps {
    isChecked: boolean;
    onToggle: () => void;
    label: string;
    disabled?: boolean;
    disabledHint?: string;
    onDisabledHintPress?: () => void;
}
