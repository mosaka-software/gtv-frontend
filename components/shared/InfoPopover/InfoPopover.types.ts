export interface InfoPopoverProps {
    visible: boolean;
    title: string;
    subtitle?: string;
    buttonText?: string;
    onDismiss: () => void;
}
