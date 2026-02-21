import { useButtonNavigation } from '@/components/shared/ButtonNavigation';
import { apiClient, episodeService, useVideoUpload } from '@/services';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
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
        releaseType: 'immediate',
        scheduledReleaseDate: null,
        isPaidContent: false,
        price: '',
    });

    // Video upload state
    const { uploadState, setUploadState, startUpload } = useVideoUpload();

    const videoStatusText = useMemo(
        () => getVideoStatusText(uploadState.status, uploadState.file !== null),
        [uploadState.status, uploadState.file]
    );

    // Trigger upload when entering Review step with a file that needs upload
    useEffect(() => {
        if (currentStep === EpisodeStep.REVIEW) {
            Alert.alert('Series ID', episodeData.selectedSeriesId || 'No series selected');

            if (uploadState.needsUpload && uploadState.file) {
                startUpload(uploadState.file);
            }
        }
    }, [currentStep, uploadState.needsUpload, uploadState.file, startUpload, episodeData.selectedSeriesId]);

    const updateEpisodeData = useCallback((data: Partial<EpisodeFormData>) => {
        setEpisodeData((prev) => ({ ...prev, ...data }));
    }, []);

    const handleBackPress = useCallback(() => {
        router.back();
    }, [router]);

    const handleEditStep = useCallback((step: EpisodeStep) => {
        setCurrentStep(step);
    }, []);

    const buildReleaseParams = (): string => {
        if (episodeData.releaseType === 'immediate') {
            return '{}';
        }
        if (episodeData.releaseType === 'date' && episodeData.scheduledReleaseDate) {
            const timestamp = Math.floor(episodeData.scheduledReleaseDate.getTime() / 1000);
            return JSON.stringify({ scheduled_release_ts: timestamp });
        }
        return '{}';
    };

    const { handleBack, handleContinue, handlePublish } = useButtonNavigation({
        currentStep,
        totalSteps: TOTAL_STEPS,
        setCurrentStep,
        onPublish: async () => {
            // Validate required fields before API call
            if (!uploadState.file || !uploadState.uploadId) {
                Alert.alert('Video Required', 'Please select a video file to publish your episode.');
                return;
            }

            if (uploadState.status === 'error') {
                Alert.alert('Upload Failed', 'The video upload failed. Please go back and try selecting the video again.');
                return;
            }

            // Validate scheduled release date if scheduled type
            if (episodeData.releaseType === 'date' && !episodeData.scheduledReleaseDate) {
                Alert.alert('Date Required', 'Please select a scheduled release date.');
                return;
            }

            // Validate scheduled date is in the future
            if (episodeData.releaseType === 'date' && episodeData.scheduledReleaseDate) {
                if (episodeData.scheduledReleaseDate.getTime() < Date.now()) {
                    Alert.alert('Invalid Date', 'Scheduled release date must be in the future.');
                    return;
                }
            }

            // Validate price (only when paywalled)
            let priceInCents = 0;
            if (episodeData.isPaidContent) {
                const priceFloat = parseFloat(episodeData.price);
                if (!episodeData.price || isNaN(priceFloat) || priceFloat <= 0) {
                    Alert.alert('Price Required', 'Please set a valid price for your episode.');
                    return;
                }
                priceInCents = Math.round(priceFloat * 100);
            }

            // Check API connectivity first
            await apiClient.health();

            const payload = {
                series_id: Number(episodeData.selectedSeriesId),
                title: episodeData.title,
                description: episodeData.description,
                bunny_id: uploadState.uploadId,
                release_type: episodeData.releaseType,
                release_params: buildReleaseParams(),
                price: priceInCents,
            };
            console.log('=== PUBLISHING EPISODE ===');
            console.log('Payload:', JSON.stringify(payload, null, 2));

            try {
                const episode = await episodeService.create(payload);
                console.log('Episode created:', episode);

                const successMessage = uploadState.status === 'uploading'
                    ? 'Your episode is published! Your video is still uploading in the background - we\'ll notify you when it\'s ready.'
                    : 'Episode published successfully!';

                Alert.alert('Success', successMessage, [
                    { text: 'OK', onPress: () => router.back() },
                ]);
            } catch (error) {
                console.error('Failed to publish episode:', error);
                const errorMessage = error instanceof Error ? error.message : String(error);
                Alert.alert(
                    'Error',
                    `Failed to publish episode.\n\nDetails: ${errorMessage}\n\nPayload sent:\n${JSON.stringify(payload, null, 2)}`
                );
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
