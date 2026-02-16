import { useButtonNavigation } from '@/components/shared/ButtonNavigation';
import { TOTAL_STEPS, useSeriesForm } from '@/context/SeriesForm';
import { useAuth } from '@/hooks/useAuth';
import { seriesService } from '@/services';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Alert } from 'react-native';

export const useCreateSeriesScreen = () => {
    const router = useRouter();
    const { userId } = useAuth();
    const {
        currentStep,
        formData,
        goToNextStep,
        goToPreviousStep,
        saveDraft,
        isStepValid,
    } = useSeriesForm();

    const handleBackPress = useCallback(() => {
        Alert.alert(
            'Save as draft?',
            'Would you like to save your progress before leaving?',
            [
                {
                    text: 'No',
                    style: 'cancel',
                    onPress: () => router.back(),
                },
                {
                    text: 'Yes',
                    onPress: async () => {
                        await saveDraft();
                        router.back();
                    },
                },
            ]
        );
    }, [router, saveDraft]);

    const { handleBack, handleContinue, handlePublish } = useButtonNavigation({
        currentStep,
        totalSteps: TOTAL_STEPS,
        onBack: goToPreviousStep,
        onContinue: goToNextStep,
        onPublish: async () => {
            const payload = {
                owner_id: userId ?? '',
                title: formData.details.title,
                description: formData.details.description,
            };
            console.log('=== PUBLISHING SERIES ===');
            console.log('Payload:', JSON.stringify(payload, null, 2));
            console.log('owner_id type:', typeof payload.owner_id, 'value:', payload.owner_id);
            Alert.alert('Debug', `Sending:\nowner_id: ${payload.owner_id}\ntitle: ${payload.title}\ndesc: ${payload.description}`);

            try {
                const series = await seriesService.create(payload);
                console.log('Series created:', JSON.stringify(series, null, 2));
                Alert.alert('Success', 'Series published successfully!', [
                    { text: 'OK', onPress: () => router.back() },
                ]);
            } catch (error) {
                const errorMsg = error instanceof Error ? error.message : String(error);
                console.error('Failed to publish series:', errorMsg);
                Alert.alert('Error', `Failed to publish series:\n\n${errorMsg}`);
            }
        },
    });

    return {
        // State
        currentStep,
        totalSteps: TOTAL_STEPS,
        isContinueDisabled: !isStepValid(currentStep),

        // Handlers
        handleBackPress,
        handleBack,
        handleContinue,
        handlePublish,
    };
};
