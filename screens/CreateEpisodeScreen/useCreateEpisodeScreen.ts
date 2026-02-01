import { useCallback, useState, useEffect, useMemo } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useButtonNavigation } from '@/components/shared/ButtonNavigation';
import { apiClient, episodeService, useVideoUpload } from '@/services';
import {
    EpisodeStep,
    type EpisodeFormData,
    type UploadFileState,
} from './CreateEpisodeScreen.types';

const TOTAL_STEPS = 2;

const getVideoStatusText = (
    status: UploadFileState['status'],
    hasFile: boolean
): string => {
    if (!hasFile) return '✗ Not uploaded';
    switch (status) {
        case 'idle':
            return '📎 Video selected - will upload on review';
        case 'uploading':
            return '⏳ Uploading in background...';
        case 'success':
            return '✓ Video uploaded successfully';
        case 'error':
            return '⚠️ Upload failed';
        default:
            return '✗ Not uploaded';
    }
};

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

    // Video upload state
    const { uploadState, setUploadState, startUpload } = useVideoUpload();

    const videoStatusText = useMemo(
        () => getVideoStatusText(uploadState.status, uploadState.file !== null),
        [uploadState.status, uploadState.file]
    );

    // Trigger upload when entering Review step with a file that needs upload
    useEffect(() => {
        if (
            currentStep === EpisodeStep.REVIEW &&
            uploadState.needsUpload &&
            uploadState.file
        ) {
            startUpload(uploadState.file);
        }
    }, [currentStep, uploadState.needsUpload, uploadState.file, startUpload]);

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
                video_guid: uploadState.uploadId ?? undefined,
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
        videoStatusText,
        selectedVideoName: uploadState.file?.name ?? null,

        // Handlers
        updateEpisodeData,
        setUploadState,
        handleBackPress,
        handleBack,
        handleContinue,
        handlePublish,
        handleEditStep,
    };
};
