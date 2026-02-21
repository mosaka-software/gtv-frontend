import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActionSheetIOS, Alert, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ButtonNavigation from '@/components/shared/ButtonNavigation';
import PageHeader from '@/components/shared/PageHeader';
import ProgressBar from '@/components/shared/ProgressBar';
import { useStripeStatus } from '@/hooks/useStripeStatus';
import UploadEpisode, { useSeriesOptions } from '@/modules/UploadEpisode';
import EpisodeReviewStep from './components/EpisodeReviewStep';

import { makeStyles } from './CreateEpisodeScreen.styles';
import { EpisodeStep } from './CreateEpisodeScreen.types';
import { useCreateEpisodeScreen } from './useCreateEpisodeScreen';

const CreateEpisodeScreen: React.FC = () => {
    const styles = makeStyles();
    const {
        currentStep,
        totalSteps,
        episodeData,
        videoStatusText,
        selectedVideoName,
        updateEpisodeData,
        setUploadState,
        handleBackPress,
        handleBack,
        handleContinue,
        handlePublish,
        handleEditStep,
    } = useCreateEpisodeScreen();
    const { seriesOptions } = useSeriesOptions();
    const { canAcceptPayments } = useStripeStatus();
    const router = useRouter();

    const getSeriesLabel = (seriesId: string): string => {
        const series = seriesOptions.find((s) => s.value === seriesId);
        return series?.label || '—';
    };

    const handleVideoFromPhotoLibrary = async () => {
        Alert.alert('Debug', 'Photo Library handler called');
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['videos'],
            });

            if (result.canceled) {
                Alert.alert('Debug', 'User canceled');
                return;
            }

            const asset = result.assets[0];
            const file: DocumentPicker.DocumentPickerAsset = {
                uri: asset.uri,
                name: asset.fileName || `video-${Date.now()}.mp4`,
                size: asset.fileSize,
                mimeType: asset.mimeType || 'video/mp4',
                lastModified: Date.now(),
            };

            setUploadState({
                file,
                uploadId: null,
                needsUpload: true,
                status: 'idle',
                progress: 0,
            });
            updateEpisodeData({ videoUri: file.uri });
            Alert.alert('Video Selected (Photo Library)', `Name: ${file.name}`);
        } catch (error) {
            Alert.alert('Error', `Photo Library error: ${error}`);
        }
    };

    const handleVideoFromFiles = async () => {
        Alert.alert('Debug', 'Files handler called');
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'video/*',
                copyToCacheDirectory: true,
            });

            if (result.canceled) {
                Alert.alert('Debug', 'User canceled');
                return;
            }

            const file = result.assets[0];
            setUploadState({
                file,
                uploadId: null,
                needsUpload: true,
                status: 'idle',
                progress: 0,
            });
            updateEpisodeData({ videoUri: file.uri });
            Alert.alert('Video Selected (Files)', `Name: ${file.name}`);
        } catch (error) {
            Alert.alert('Error', `Files error: ${error}`);
        }
    };

    const handleUploadVideo = () => {
        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: ['Photo Library', 'Files', 'Cancel'],
                    cancelButtonIndex: 2,
                },
                (buttonIndex) => {
                    if (buttonIndex === 0) {
                        handleVideoFromPhotoLibrary();
                    } else if (buttonIndex === 1) {
                        handleVideoFromFiles();
                    }
                }
            );
        } else {
            Alert.alert('Select Video', 'Choose where to select your video from', [
                { text: 'Photo Library', onPress: handleVideoFromPhotoLibrary },
                { text: 'Files', onPress: handleVideoFromFiles },
                { text: 'Cancel', style: 'cancel' },
            ]);
        }
    };

    const handleUploadThumbnail = () => {
        // TODO: Implement image picker
        console.log('Upload thumbnail');
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case EpisodeStep.UPLOAD:
                return (
                    <View style={styles.stepContainer}>
                        <UploadEpisode
                            isPilot={false}
                            data={{
                                title: episodeData.title,
                                description: episodeData.description,
                                selectedSeriesId: episodeData.selectedSeriesId,
                                releaseType: episodeData.releaseType,
                                scheduledReleaseDate: episodeData.scheduledReleaseDate,
                                isPaidContent: episodeData.isPaidContent,
                                price: episodeData.price,
                            }}
                            onDataChange={(data) => updateEpisodeData(data)}
                            onTogglePaidContent={() => updateEpisodeData({ isPaidContent: !episodeData.isPaidContent })}
                            onUploadVideo={handleUploadVideo}
                            onUploadThumbnail={handleUploadThumbnail}
                            selectedVideoName={selectedVideoName}
                            isPaidContentDisabled={!canAcceptPayments}
                            paidContentDisabledHint="Set up your Stripe account to enable paid content"
                            onPaidContentDisabledHintPress={() => router.push('/stripeSetup')}
                        />
                    </View>
                );
            case EpisodeStep.REVIEW:
                return (
                    <EpisodeReviewStep
                        seriesLabel={getSeriesLabel(episodeData.selectedSeriesId)}
                        episodeData={episodeData}
                        videoStatusText={videoStatusText}
                        onEditSeries={() => handleEditStep(EpisodeStep.UPLOAD)}
                        onEditDetails={() => handleEditStep(EpisodeStep.UPLOAD)}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Fixed Top Section */}
            <View style={styles.topSection}>
                <PageHeader title="Add Episode" onBackPress={handleBackPress} />
                <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />
            </View>

            {/* Scrollable Middle Section */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {renderStepContent()}
            </ScrollView>

            {/* Fixed Bottom Section */}
            <View style={styles.bottomSection}>
                <ButtonNavigation
                    currentStep={currentStep}
                    totalSteps={totalSteps}
                    onBack={handleBack}
                    onContinue={handleContinue}
                    onPublish={handlePublish}
                />
            </View>
        </SafeAreaView>
    );
};

export default CreateEpisodeScreen;
