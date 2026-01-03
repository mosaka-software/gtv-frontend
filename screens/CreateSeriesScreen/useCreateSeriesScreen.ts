import { useButtonNavigation } from '@/components/shared/ButtonNavigation';
import { TOTAL_STEPS, useSeriesForm } from '@/context/SeriesForm';
import { apiClient, seriesService } from '@/services';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Alert } from 'react-native';

export const useCreateSeriesScreen = () => {
    const router = useRouter();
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
            // Check API connectivity first
            await apiClient.health();

            const payload = {
                owner_id: 123, // TODO: Replace with actual user ID
                title: formData.details.title,
                description: formData.details.description,
            };
            console.log('=== PUBLISHING SERIES ===');
            console.log('Payload:', JSON.stringify(payload, null, 2));

            try {
                const series = await seriesService.create(payload);
                console.log('Series created:', series);
                Alert.alert('Success', 'Series published successfully!', [
                    { text: 'OK', onPress: () => router.back() },
                ]);
            } catch (error) {
                console.error('Failed to publish series:', error);
                Alert.alert('Error', 'Failed to publish series. Please try again.');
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
