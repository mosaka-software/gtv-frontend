import React from 'react';
import { View, Text } from 'react-native';
import ReviewSection from '@/components/shared/ReviewSection';
import { ReleaseType } from '@/services/episode/episode.service';
import { formatPrice } from '@/utils/formatPrice';
import { makeStyles } from './EpisodeReviewStep.styles';
import type { EpisodeReviewStepProps } from './EpisodeReviewStep.types';

const formatReleaseCondition = (
    releaseType: ReleaseType,
    scheduledDate: Date | null,
    fundraisingGoal: string,
): string => {
    switch (releaseType) {
        case ReleaseType.IMMEDIATE:
            return 'Immediate Release';
        case ReleaseType.DATE:
            if (scheduledDate) {
                return `Scheduled: ${scheduledDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                })}`;
            }
            return 'Scheduled (date not set)';
        case ReleaseType.FUNDRAISE: {
            const goal = parseFloat(fundraisingGoal || '0');
            return goal > 0
                ? `Fundraise: $${goal.toFixed(2)} goal`
                : 'Fundraise (goal not set)';
        }
        case ReleaseType.UNRELEASED:
            return 'Unreleased';
        default:
            return 'Unknown';
    }
};

const EpisodeReviewStep: React.FC<EpisodeReviewStepProps> = ({
    seriesLabel,
    episodeData,
    videoStatusText,
    onEditSeries,
    onEditDetails,
}) => {
    const styles = makeStyles();
    const isVideoUploaded =
        videoStatusText.includes('✓') || videoStatusText.includes('⏳');

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Review & Publish</Text>
            <Text style={styles.subtitle}>
                Review your episode before publishing
            </Text>

            {/* Series Section */}
            <ReviewSection title="Series" onEdit={onEditSeries}>
                <View style={styles.field}>
                    <Text style={styles.fieldValue}>{seriesLabel}</Text>
                </View>
            </ReviewSection>

            {/* Episode Details Section */}
            <ReviewSection title="Episode Details" onEdit={onEditDetails}>
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Title</Text>
                    <Text style={styles.fieldValue}>
                        {episodeData.title || '—'}
                    </Text>
                </View>
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Description</Text>
                    <Text style={styles.fieldValue}>
                        {episodeData.description || '—'}
                    </Text>
                </View>
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Release Condition</Text>
                    <Text style={styles.fieldValue}>
                        {formatReleaseCondition(
                            episodeData.releaseType,
                            episodeData.scheduledReleaseDate,
                            episodeData.fundraisingGoal,
                        )}
                    </Text>
                </View>
                {episodeData.season ? (
                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Season</Text>
                        <Text style={styles.fieldValue}>{episodeData.season}</Text>
                    </View>
                ) : null}
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Visibility</Text>
                    <Text style={styles.fieldValue}>
                        {episodeData.isHidden ? 'Hidden' : 'Visible'}
                    </Text>
                </View>
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Pricing</Text>
                    <Text style={styles.fieldValue}>
                        {episodeData.isPaidContent
                            ? formatPrice(Math.round(parseFloat(episodeData.price || '0') * 100))
                            : 'Free'}
                    </Text>
                </View>
                <View style={styles.mediaStatus}>
                    <View style={styles.mediaItem}>
                        <Text style={styles.fieldLabel}>Video</Text>
                        <Text
                            style={
                                isVideoUploaded
                                    ? styles.uploaded
                                    : styles.notUploaded
                            }
                        >
                            {videoStatusText}
                        </Text>
                    </View>
                    <View style={styles.mediaItem}>
                        <Text style={styles.fieldLabel}>Thumbnail</Text>
                        <Text
                            style={
                                episodeData.thumbnailUri
                                    ? styles.uploaded
                                    : styles.notUploaded
                            }
                        >
                            {episodeData.thumbnailUri ? '✓ Uploaded' : '✗ Not uploaded'}
                        </Text>
                    </View>
                </View>
            </ReviewSection>
        </View>
    );
};

export default EpisodeReviewStep;
