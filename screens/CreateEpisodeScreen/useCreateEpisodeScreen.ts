import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useButtonNavigation } from '@/components/shared/ButtonNavigation';
import { apiClient, episodeService } from '@/services';
import { EpisodeStep, type EpisodeFormData } from './CreateEpisodeScreen.types';

const TOTAL_STEPS = 2;

export const useCreateEpisodeScreen = () => {
    const router = useRouter();

    const [currentStep, setCurrentStep] = useState<EpisodeStep>(EpisodeStep.UPLOAD);
    const [episodeData, setEpisodeData] = useState<EpisodeFormData>({
        selectedSeriesId: '',
        title: '',
        description: '',
        videoUri: null,
        thumbnailUri: null,
    });

    const updateEpisodeData = useCallback((data: Partial<EpisodeFormData>) => {
        setEpisodeData((prev) => ({ ...prev, ...data }));
    }, []);

    const handleBackPress = useCallback(() => {
        router.back();
    }, [router]);

    const handleEditStep = useCallback((step: EpisodeStep) => {
        setCurrentStep(step);
    }, []);

    const { handleBack, handleContinue, handlePublish } = useButtonNavigation({
        currentStep,
        totalSteps: TOTAL_STEPS,
        setCurrentStep,
        onPublish: async () => {
            // Check API connectivity first
            await apiClient.health();

            const payload = {
                series_id: Number(episodeData.selectedSeriesId),
                title: episodeData.title,
                description: episodeData.description,
            };
            console.log('=== PUBLISHING EPISODE ===');
            console.log('Payload:', JSON.stringify(payload, null, 2));

            try {
                const episode = await episodeService.create(payload);
                console.log('Episode created:', episode);
                Alert.alert('Success', 'Episode published successfully!', [
                    { text: 'OK', onPress: () => router.back() },
                ]);
            } catch (error) {
                console.error('Failed to publish episode:', error);
                Alert.alert('Error', 'Failed to publish episode. Please try again.');
            }
        },
    });

    return {
        // State
        currentStep,
        totalSteps: TOTAL_STEPS,
        episodeData,

        // Handlers
        updateEpisodeData,
        handleBackPress,
        handleBack,
        handleContinue,
        handlePublish,
        handleEditStep,
    };
};
