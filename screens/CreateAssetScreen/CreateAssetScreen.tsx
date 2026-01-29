import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';

import CMSHeader from '@/components/createSeries/CMSHeader';
import ButtonNavigation, { useButtonNavigation } from '@/components/shared/ButtonNavigation';
import InfoPopover from '@/components/shared/InfoPopover';
import ProgressBar from '@/components/shared/ProgressBar';
import { useSeriesOptions } from '@/modules/UploadEpisode';

import AssetTypeStep from './components/AssetTypeStep';
import AssetSettingsStep from './components/AssetSettingsStep';
import AssetReviewStep from './components/AssetReviewStep';

import { makeStyles } from './CreateAssetScreen.styles';
import {
    AssetStep,
    AssetType,
    ASSET_TYPE_CONFIGS,
    INITIAL_ASSET_FORM_DATA,
    type AssetFormData,
} from './CreateAssetScreen.types';

const TOTAL_STEPS = 3;

const CreateAssetScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const { seriesOptions } = useSeriesOptions();

    const [currentStep, setCurrentStep] = useState<AssetStep>(AssetStep.SELECT_TYPE);
    const [assetData, setAssetData] = useState<AssetFormData>(INITIAL_ASSET_FORM_DATA);
    const [selectedThumbnailName, setSelectedThumbnailName] = useState<string | null>(null);
    const [selectedSupportingMediaName, setSelectedSupportingMediaName] = useState<string | null>(null);
    const [showSuccessPopover, setShowSuccessPopover] = useState(false);

    const isCustomAsset = assetData.assetType === AssetType.CUSTOM;

    const updateAssetData = (data: Partial<AssetFormData>) => {
        setAssetData((prev) => ({ ...prev, ...data }));
    };

    const handleBackPress = () => {
        router.back();
    };

    const handleUploadThumbnail = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: 'image/*',
            copyToCacheDirectory: true,
        });

        if (result.canceled) return;

        const file = result.assets[0];
        setSelectedThumbnailName(file.name ?? null);
        updateAssetData({ thumbnailUri: file.uri });
    };

    const handleUploadSupportingMedia = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: ['image/*', 'video/*'],
            copyToCacheDirectory: true,
        });

        if (result.canceled) return;

        const file = result.assets[0];
        setSelectedSupportingMediaName(file.name ?? null);
        updateAssetData({ supportingMediaUri: file.uri });
    };

    const handleSaveDraft = () => {
        console.log('Saving as draft:', assetData);
        // TODO: Implement draft save logic
        router.back();
    };

    const { handleBack, handleContinue, handlePublish } = useButtonNavigation({
        currentStep,
        totalSteps: TOTAL_STEPS,
        setCurrentStep,
        onPublish: () => {
            if (isCustomAsset) {
                console.log('Submitting custom asset request:', assetData);
                setShowSuccessPopover(true);
            } else {
                console.log('Publishing asset:', assetData);
                // TODO: Implement publish logic
                router.back();
            }
        },
    });

    const handleDismissSuccessPopover = () => {
        setShowSuccessPopover(false);
        router.back();
    };

    const handleEditStep = (step: AssetStep) => {
        setCurrentStep(step);
    };

    const getSeriesLabel = (seriesId: string): string => {
        const series = seriesOptions.find((s) => s.value === seriesId);
        return series?.label || '—';
    };

    const getAssetTypeLabel = (assetType: AssetType | null): string => {
        if (!assetType) return '—';
        const config = ASSET_TYPE_CONFIGS.find((c) => c.type === assetType);
        return config?.title || '—';
    };

    const isContinueDisabled =
        currentStep === AssetStep.SELECT_TYPE && assetData.assetType === null;

    const renderStepContent = () => {
        switch (currentStep) {
            case AssetStep.SELECT_TYPE:
                return (
                    <View style={styles.stepContainer}>
                        <AssetTypeStep
                            selectedType={assetData.assetType}
                            onSelectType={(type) => updateAssetData({ assetType: type })}
                        />
                    </View>
                );
            case AssetStep.SETTINGS:
                return (
                    <View style={styles.stepContainer}>
                        <AssetSettingsStep
                            assetType={assetData.assetType!}
                            formData={assetData}
                            onFormDataChange={updateAssetData}
                            onUploadThumbnail={handleUploadThumbnail}
                            selectedThumbnailName={selectedThumbnailName}
                            onUploadSupportingMedia={handleUploadSupportingMedia}
                            selectedSupportingMediaName={selectedSupportingMediaName}
                        />
                    </View>
                );
            case AssetStep.REVIEW:
                return (
                    <AssetReviewStep
                        assetTypeLabel={getAssetTypeLabel(assetData.assetType)}
                        seriesLabel={getSeriesLabel(assetData.selectedSeriesId)}
                        formData={assetData}
                        onEditAssetType={() => handleEditStep(AssetStep.SELECT_TYPE)}
                        onEditSettings={() => handleEditStep(AssetStep.SETTINGS)}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.topSection}>
                <CMSHeader title="Create Asset" onBackPress={handleBackPress} />
                <ProgressBar currentStep={currentStep} totalSteps={TOTAL_STEPS} />
            </View>

            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {renderStepContent()}
                </ScrollView>
            </KeyboardAvoidingView>

            <View style={styles.bottomSection}>
                <ButtonNavigation
                    currentStep={currentStep}
                    totalSteps={TOTAL_STEPS}
                    onBack={handleBack}
                    onContinue={handleContinue}
                    onPublish={handlePublish}
                    isContinueDisabled={isContinueDisabled}
                    showDraftButton={!isCustomAsset}
                    onSaveDraft={handleSaveDraft}
                    primaryButtonText={isCustomAsset ? 'Submit' : undefined}
                />
            </View>

            <InfoPopover
                visible={showSuccessPopover}
                title="Custom Asset Request Submitted!"
                subtitle="We'll be in touch soon!"
                onDismiss={handleDismissSuccessPopover}
            />
        </SafeAreaView>
    );
};

export default CreateAssetScreen;
