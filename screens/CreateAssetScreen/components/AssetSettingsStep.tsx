import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import Dropdown from '@/components/shared/Dropdown';
import FreeTextInput, { InputType } from '@/components/shared/FreeTextInput';
import MediaUpload from '@/components/shared/MediaUpload';
import SegmentedControl from '@/components/shared/SegmentedControl';
import Checkbox from '@/components/shared/Checkbox';
import DateTimePicker from '@/components/shared/DateTimePicker';
import { useSeriesOptions } from '@/modules/UploadEpisode';
import {
    AssetType,
    ExperienceType,
    ASSET_TYPE_CONFIGS,
    type AssetFormData,
} from '../CreateAssetScreen.types';
import { makeStyles } from './AssetSettingsStep.styles';

interface AssetSettingsStepProps {
    assetType: AssetType;
    formData: AssetFormData;
    onFormDataChange: (data: Partial<AssetFormData>) => void;
    onUploadThumbnail: () => void;
    selectedThumbnailName?: string | null;
    onUploadSupportingMedia?: () => void;
    selectedSupportingMediaName?: string | null;
}

const EXPERIENCE_TYPE_OPTIONS = ['In-Person', 'Virtual'];

const AssetSettingsStep: React.FC<AssetSettingsStepProps> = ({
    assetType,
    formData,
    onFormDataChange,
    onUploadThumbnail,
    selectedThumbnailName,
    onUploadSupportingMedia,
    selectedSupportingMediaName,
}) => {
    const styles = makeStyles();
    const { seriesOptions, isLoading: isLoadingSeries } = useSeriesOptions();

    const getAssetTypeLabel = (): string => {
        const config = ASSET_TYPE_CONFIGS.find((c) => c.type === assetType);
        return config?.title || 'Asset';
    };

    const handleExperienceTypeChange = (index: number) => {
        onFormDataChange({
            experienceType:
                index === 0 ? ExperienceType.IN_PERSON : ExperienceType.VIRTUAL,
        });
    };

    const experienceTypeIndex =
        formData.experienceType === ExperienceType.IN_PERSON ? 0 : 1;

    const thumbnailDescription = selectedThumbnailName
        ? `✓ ${selectedThumbnailName}`
        : 'Tap to upload a thumbnail image';

    const supportingMediaDescription = selectedSupportingMediaName
        ? `✓ ${selectedSupportingMediaName}`
        : 'Tap to upload a photo or video';

    // Custom Asset has a completely different form
    if (assetType === AssetType.CUSTOM) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Custom Asset Request</Text>
                <Text style={styles.subtitle}>
                    Tell us about your custom asset idea
                </Text>

                <FreeTextInput
                    title="Asset Name"
                    placeholder="Enter asset name..."
                    value={formData.customAssetName}
                    onChangeText={(customAssetName) =>
                        onFormDataChange({ customAssetName })
                    }
                    maxLength={100}
                    inputType={InputType.TITLE}
                />

                <FreeTextInput
                    title="Asset Description (include any relevant links)"
                    placeholder="Describe your asset idea..."
                    value={formData.customAssetDescription}
                    onChangeText={(customAssetDescription) =>
                        onFormDataChange({ customAssetDescription })
                    }
                    maxLength={1000}
                    inputType={InputType.DESCRIPTION}
                />

                <FreeTextInput
                    title="How would you want this asset distributed?"
                    placeholder="e.g., via email, GTV platform, physically, another platform..."
                    value={formData.distributionMethod}
                    onChangeText={(distributionMethod) =>
                        onFormDataChange({ distributionMethod })
                    }
                    maxLength={500}
                    inputType={InputType.DESCRIPTION}
                />

                <FreeTextInput
                    title="How can our team assist?"
                    placeholder="Tell us how we can help..."
                    value={formData.teamAssistance}
                    onChangeText={(teamAssistance) =>
                        onFormDataChange({ teamAssistance })
                    }
                    maxLength={500}
                    inputType={InputType.DESCRIPTION}
                />

                <MediaUpload
                    title="Supporting Media (Optional)"
                    description={supportingMediaDescription}
                    onPress={onUploadSupportingMedia ?? (() => {})}
                />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{getAssetTypeLabel()} Asset Settings</Text>
            <Text style={styles.subtitle}>
                Configure your {getAssetTypeLabel().toLowerCase()} asset details
            </Text>

            {/* Parent Series Dropdown */}
            {isLoadingSeries ? (
                <ActivityIndicator size="small" />
            ) : (
                <Dropdown
                    label="Parent Series"
                    placeholder="Select a series..."
                    value={formData.selectedSeriesId}
                    options={seriesOptions}
                    onChange={(selectedSeriesId) =>
                        onFormDataChange({ selectedSeriesId })
                    }
                />
            )}

            {/* Common Fields */}
            <FreeTextInput
                title="Display Name"
                placeholder="Enter asset display name..."
                value={formData.displayName}
                onChangeText={(displayName) => onFormDataChange({ displayName })}
                maxLength={100}
                inputType={InputType.TITLE}
            />

            <FreeTextInput
                title="Description"
                placeholder="Describe your asset..."
                value={formData.description}
                onChangeText={(description) => onFormDataChange({ description })}
                maxLength={500}
                inputType={InputType.DESCRIPTION}
            />

            <FreeTextInput
                title="Price ($)"
                placeholder="0.00"
                value={formData.price}
                onChangeText={(price) => onFormDataChange({ price })}
                maxLength={10}
                inputType={InputType.TITLE}
            />

            <FreeTextInput
                title="Quantity (leave empty for unlimited)"
                placeholder="Unlimited"
                value={formData.quantity}
                onChangeText={(quantity) => onFormDataChange({ quantity })}
                maxLength={10}
                inputType={InputType.TITLE}
            />

            {/* Digital-Specific Fields */}
            {assetType === AssetType.DIGITAL && (
                <>
                    <Text style={styles.sectionTitle}>Digital Asset Options</Text>
                    <MediaUpload
                        title="Thumbnail (Optional)"
                        description={thumbnailDescription}
                        onPress={onUploadThumbnail}
                    />
                </>
            )}

            {/* Experiential-Specific Fields */}
            {assetType === AssetType.EXPERIENTIAL && (
                <>
                    <Text style={styles.sectionTitle}>Event Details</Text>

                    <DateTimePicker
                        label="Event Date & Time"
                        value={formData.eventDate}
                        onChange={(eventDate) => onFormDataChange({ eventDate })}
                        placeholder="Select date and time..."
                    />

                    <SegmentedControl
                        label="Experience Type"
                        options={EXPERIENCE_TYPE_OPTIONS}
                        selectedIndex={experienceTypeIndex}
                        onChange={handleExperienceTypeChange}
                    />

                    {formData.experienceType === ExperienceType.IN_PERSON && (
                        <FreeTextInput
                            title="Location"
                            placeholder="Enter venue address..."
                            value={formData.location}
                            onChangeText={(location) => onFormDataChange({ location })}
                            maxLength={200}
                            inputType={InputType.TITLE}
                        />
                    )}

                    {formData.experienceType === ExperienceType.VIRTUAL && (
                        <Checkbox
                            label="Use platform video conferencing"
                            isChecked={formData.usePlatformVideoConferencing}
                            onToggle={() =>
                                onFormDataChange({
                                    usePlatformVideoConferencing:
                                        !formData.usePlatformVideoConferencing,
                                })
                            }
                        />
                    )}
                </>
            )}
        </View>
    );
};

export default AssetSettingsStep;
