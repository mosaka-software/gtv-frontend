import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CMSHeader from '@/components/createSeries/CMSHeader';
import ButtonNavigation from '@/components/shared/ButtonNavigation';
import ProgressBar from '@/components/shared/ProgressBar';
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
        updateEpisodeData,
        handleBackPress,
        handleBack,
        handleContinue,
        handlePublish,
        handleEditStep,
    } = useCreateEpisodeScreen();
    const { seriesOptions } = useSeriesOptions();

    const getSeriesLabel = (seriesId: string): string => {
        const series = seriesOptions.find((s) => s.value === seriesId);
        return series?.label || '—';
    };

    const handleUploadVideo = () => {
        // TODO: Implement video picker
        console.log('Upload video');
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
                            }}
                            onDataChange={(data) => updateEpisodeData(data)}
                            onUploadVideo={handleUploadVideo}
                            onUploadThumbnail={handleUploadThumbnail}
                        />
                    </View>
                );
            case EpisodeStep.REVIEW:
                return (
                    <EpisodeReviewStep
                        seriesLabel={getSeriesLabel(episodeData.selectedSeriesId)}
                        episodeData={episodeData}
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
                <CMSHeader title="Add Episode" onBackPress={handleBackPress} />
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
