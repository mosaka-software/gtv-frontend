export interface ButtonNavigationProps {
    currentStep: number;
    totalSteps: number;
    onBack: () => void;
    onContinue: () => void;
    onPublish: () => void;
    isPublishing?: boolean;
    isContinueDisabled?: boolean;
    // Optional draft button support
    showDraftButton?: boolean;
    onSaveDraft?: () => void;
    isSavingDraft?: boolean;
    // Override primary button text (defaults to "Publish" on last step)
    primaryButtonText?: string;
}
