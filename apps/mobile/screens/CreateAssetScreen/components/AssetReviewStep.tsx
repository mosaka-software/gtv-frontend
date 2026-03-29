import React from 'react';
import { View, Text } from 'react-native';
import ReviewSection from '@/components/shared/ReviewSection';
import {
    AssetType,
    ExperienceType,
    type AssetFormData,
} from '../CreateAssetScreen.types';
import { makeStyles } from './AssetReviewStep.styles';
import { useAssetReviewStep } from './useAssetReviewStep';

interface AssetReviewStepProps {
    assetTypeLabel: string;
    seriesLabel: string;
    formData: AssetFormData;
    onEditAssetType: () => void;
    onEditSettings: () => void;
}

const AssetReviewStep: React.FC<AssetReviewStepProps> = ({
    assetTypeLabel,
    seriesLabel,
    formData,
    onEditAssetType,
    onEditSettings,
}) => {
    const styles = makeStyles();
    const { formatDateTime, formatPrice, formatQuantity, getExperienceTypeLabel } =
        useAssetReviewStep();

    const isCustomAsset = formData.assetType === AssetType.CUSTOM;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                {isCustomAsset ? 'Review & Submit' : 'Review & Publish'}
            </Text>
            <Text style={styles.subtitle}>
                {isCustomAsset
                    ? 'Review your custom asset request before submitting'
                    : 'Review your asset before publishing'}
            </Text>

            {/* Asset Type Section */}
            <ReviewSection title="Asset Type" onEdit={onEditAssetType}>
                <View style={styles.field}>
                    <Text style={styles.fieldValue}>{assetTypeLabel}</Text>
                </View>
            </ReviewSection>

            {/* Custom Asset Details Section */}
            {isCustomAsset && (
                <ReviewSection title="Request Details" onEdit={onEditSettings}>
                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Asset Name</Text>
                        <Text style={styles.fieldValue}>
                            {formData.customAssetName || '—'}
                        </Text>
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Description</Text>
                        <Text style={styles.fieldValue}>
                            {formData.customAssetDescription || '—'}
                        </Text>
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Distribution Method</Text>
                        <Text style={styles.fieldValue}>
                            {formData.distributionMethod || '—'}
                        </Text>
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Team Assistance</Text>
                        <Text style={styles.fieldValue}>
                            {formData.teamAssistance || '—'}
                        </Text>
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Supporting Media</Text>
                        <Text style={styles.fieldValue}>
                            {formData.supportingMediaUri ? '✓ Uploaded' : '—'}
                        </Text>
                    </View>
                </ReviewSection>
            )}

            {/* Standard Asset Details Section */}
            {!isCustomAsset && (
                <ReviewSection title="Asset Details" onEdit={onEditSettings}>
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Series/Film</Text>
                    <Text style={styles.fieldValue}>{seriesLabel || '—'}</Text>
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Display Name</Text>
                    <Text style={styles.fieldValue}>
                        {formData.displayName || '—'}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Description</Text>
                    <Text style={styles.fieldValue}>
                        {formData.description || '—'}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Price</Text>
                    <Text style={styles.fieldValue}>
                        {formatPrice(formData.price)}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Quantity</Text>
                    <Text style={styles.fieldValue}>
                        {formatQuantity(formData.quantity)}
                    </Text>
                </View>

                {/* Digital-specific fields */}
                {formData.assetType === AssetType.DIGITAL && (
                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Thumbnail</Text>
                        <Text style={styles.fieldValue}>
                            {formData.thumbnailUri ? '✓ Uploaded' : '—'}
                        </Text>
                    </View>
                )}

                {/* Experiential-specific fields */}
                {formData.assetType === AssetType.EXPERIENTIAL && (
                    <>
                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>Event Date & Time</Text>
                            <Text style={styles.fieldValue}>
                                {formData.eventDate
                                    ? formatDateTime(formData.eventDate)
                                    : '—'}
                            </Text>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>Experience Type</Text>
                            <Text style={styles.fieldValue}>
                                {getExperienceTypeLabel(formData.experienceType)}
                            </Text>
                        </View>

                        {formData.experienceType === ExperienceType.IN_PERSON && (
                            <View style={styles.field}>
                                <Text style={styles.fieldLabel}>Location</Text>
                                <Text style={styles.fieldValue}>
                                    {formData.location || '—'}
                                </Text>
                            </View>
                        )}

                        {formData.experienceType === ExperienceType.VIRTUAL && (
                            <View style={styles.field}>
                                <Text style={styles.fieldLabel}>
                                    Platform Video Conferencing
                                </Text>
                                <Text style={styles.fieldValue}>
                                    {formData.usePlatformVideoConferencing
                                        ? 'Yes'
                                        : 'No'}
                                </Text>
                            </View>
                        )}
                    </>
                )}
            </ReviewSection>
            )}
        </View>
    );
};

export default AssetReviewStep;
