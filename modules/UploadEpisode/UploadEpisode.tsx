import Checkbox from '@/components/shared/Checkbox';
import DateTimePicker from '@/components/shared/DateTimePicker';
import Dropdown from '@/components/shared/Dropdown';
import FreeTextInput, { InputType } from '@/components/shared/FreeTextInput';
import MediaUpload from '@/components/shared/MediaUpload';
import { CmsStrings } from '@/data/CmsStrings';
import { ReleaseType } from '@/services/episode/episode.service';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { makeStyles } from './UploadEpisode.styles';
import type { UploadEpisodeProps } from './UploadEpisode.types';
import { useSeriesOptions } from './useSeriesOptions';

const UploadEpisode: React.FC<UploadEpisodeProps> = ({
    isPilot,
    data,
    onDataChange,
    onTogglePaidContent,
    onUploadVideo,
    onUploadThumbnail,
    selectedVideoName,
    isPaidContentDisabled,
    paidContentDisabledHint,
    onPaidContentDisabledHintPress,
}) => {
    const styles = makeStyles();
    const strings = CmsStrings.episode;
    const headerStrings = isPilot ? strings.upload.pilot : strings.upload.regular;
    const { seriesOptions, isLoading: isLoadingSeries } = useSeriesOptions();

    const videoDescription = selectedVideoName
        ? `✓ ${selectedVideoName}`
        : strings.upload.video.description;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{headerStrings.title}</Text>
            <Text style={styles.subtitle}>{headerStrings.subtitle}</Text>

            {!isPilot && (
                isLoadingSeries ? (
                    <ActivityIndicator size="small" />
                ) : (
                    <Dropdown
                        label={strings.upload.seriesDropdown.label}
                        placeholder={strings.upload.seriesDropdown.placeholder}
                        value={data.selectedSeriesId}
                        options={seriesOptions}
                        onChange={(selectedSeriesId) => onDataChange({ selectedSeriesId })}
                    />
                )
            )}

            <FreeTextInput
                title={strings.title.label}
                placeholder={strings.title.placeholder}
                value={data.title}
                onChangeText={(title) => onDataChange({ title })}
                maxLength={strings.title.maxLength}
                inputType={InputType.TITLE}
            />

            <FreeTextInput
                title={strings.description.label}
                placeholder={strings.description.placeholder}
                value={data.description}
                onChangeText={(description) => onDataChange({ description })}
                maxLength={strings.description.maxLength}
                inputType={InputType.DESCRIPTION}
            />

            <Dropdown
                label={strings.releaseCondition.label}
                placeholder={strings.releaseCondition.placeholder}
                value={data.releaseType}
                options={CmsStrings.dropdownOptions.releaseTypes}
                onChange={(releaseType) => onDataChange({
                    releaseType: releaseType as ReleaseType,
                    scheduledReleaseDate: releaseType === ReleaseType.DATE ? data.scheduledReleaseDate : null,
                    fundraisingGoal: releaseType === ReleaseType.FUNDRAISE ? data.fundraisingGoal : '',
                })}
            />

            {data.releaseType === ReleaseType.DATE && (
                <DateTimePicker
                    label={strings.releaseCondition.datePickerLabel}
                    placeholder={strings.releaseCondition.datePickerPlaceholder}
                    value={data.scheduledReleaseDate}
                    onChange={(scheduledReleaseDate) => onDataChange({ scheduledReleaseDate })}
                />
            )}

            {data.releaseType === ReleaseType.FUNDRAISE && (
                <FreeTextInput
                    title={strings.releaseCondition.fundraiseLabel}
                    placeholder={strings.releaseCondition.fundraisePlaceholder}
                    value={data.fundraisingGoal}
                    onChangeText={(goal) => {
                        const cleaned = goal.replace(/[^0-9.]/g, '');
                        const parts = cleaned.split('.');
                        const formatted = parts.length > 2
                            ? parts[0] + '.' + parts.slice(1).join('')
                            : cleaned;
                        onDataChange({ fundraisingGoal: formatted });
                    }}
                    maxLength={10}
                    inputType={InputType.TITLE}
                />
            )}

            <Checkbox
                isChecked={data.isHidden}
                onToggle={() => onDataChange({ isHidden: !data.isHidden })}
                label="Hide this episode"
            />

            <Checkbox
                isChecked={data.isPaidContent}
                onToggle={onTogglePaidContent}
                label="Paywall this episode"
                disabled={isPaidContentDisabled}
                disabledHint={paidContentDisabledHint}
                onDisabledHintPress={onPaidContentDisabledHintPress}
            />

            {data.isPaidContent ? (
                <FreeTextInput
                    title="Price (USD)"
                    placeholder="0.00"
                    value={data.price}
                    onChangeText={(price) => {
                        const cleaned = price.replace(/[^0-9.]/g, '');
                        const parts = cleaned.split('.');
                        const formatted = parts.length > 2
                            ? parts[0] + '.' + parts.slice(1).join('')
                            : cleaned;
                        onDataChange({ price: formatted });
                    }}
                    maxLength={10}
                    inputType={InputType.TITLE}
                />
            ) : (
                <Text style={styles.freeLabel}>Episode will be available for free</Text>
            )}

            <MediaUpload
                title={strings.upload.video.title}
                description={videoDescription}
                onPress={onUploadVideo}
            />

            <MediaUpload
                title={strings.upload.thumbnail.title}
                description={strings.upload.thumbnail.description}
                onPress={onUploadThumbnail}
            />
        </View>
    );
};

export default UploadEpisode;
