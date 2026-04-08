'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { episodeService, ReleaseType } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUpload } from '@/hooks/useVideoUpload';
import { useSeriesOptions } from '@/hooks/useSeriesOptions';

export type Step = 'details' | 'review';

export function useCreateEpisodePage() {
    const router = useRouter();
    const { userId, isLoading: authLoading } = useAuthContext();
    const { uploadState, startUpload, resetUpload } = useVideoUpload();
    const { seriesOptions, getSeasonOptions, getSeriesSlug, addSeason, isLoading: seriesLoading } = useSeriesOptions();

    const [step, setStep] = useState<Step>('details');

    // Form fields
    const [seriesId, setSeriesId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [releaseType, setReleaseType] = useState<ReleaseType>(ReleaseType.IMMEDIATE);
    const [scheduledDate, setScheduledDate] = useState('');
    const [fundraiseAmount, setFundraiseAmount] = useState('');
    const [season, setSeason] = useState('');
    const [newSeasonName, setNewSeasonName] = useState('');
    const [showNewSeason, setShowNewSeason] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [isPaid, setIsPaid] = useState(false);
    const [price, setPrice] = useState('');
    const [currency, setCurrency] = useState('usd');
    const [videoFile, setVideoFile] = useState<File | null>(null);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !userId) {
            router.replace('/sign-in');
        }
    }, [authLoading, userId, router]);

    // Auto-select first series
    useEffect(() => {
        if (seriesOptions.length > 0 && !seriesId) {
            setSeriesId(seriesOptions[0].value);
        }
    }, [seriesOptions, seriesId]);

    const seasonOptions = seriesId ? getSeasonOptions(seriesId) : [];

    const handleFileDrop = useCallback(
        (file: File) => {
            setVideoFile(file);
            startUpload(file);
        },
        [startUpload],
    );

    const handleRemoveVideo = useCallback(() => {
        setVideoFile(null);
        resetUpload();
    }, [resetUpload]);

    const handleAddSeason = useCallback(async () => {
        if (!seriesId || !newSeasonName.trim()) return;
        await addSeason(seriesId, newSeasonName.trim());
        setSeason(newSeasonName.trim());
        setNewSeasonName('');
        setShowNewSeason(false);
    }, [seriesId, newSeasonName, addSeason]);

    const canProceedToReview =
        seriesId &&
        title.trim() &&
        videoFile &&
        uploadState.uploadId;

    const handleGoToReview = useCallback(() => {
        if (canProceedToReview) setStep('review');
    }, [canProceedToReview]);

    const handleBack = useCallback(() => {
        setStep('details');
    }, []);

    const buildReleaseParams = useCallback((): Record<string, unknown> => {
        switch (releaseType) {
            case ReleaseType.DATE:
                return { scheduled_release_ts: Math.floor(new Date(scheduledDate).getTime() / 1000) };
            case ReleaseType.FUNDRAISE:
                return { fundraise_amount: Number(fundraiseAmount) || 0 };
            default:
                return {};
        }
    }, [releaseType, scheduledDate, fundraiseAmount]);

    const handleSubmit = useCallback(async () => {
        if (!canProceedToReview || !uploadState.uploadId) return;
        setError(null);
        setSubmitting(true);

        try {
            await episodeService.create({
                series_id: Number(seriesId),
                title: title.trim(),
                description: description.trim(),
                bunny_id: uploadState.uploadId,
                release_type: releaseType,
                release_params: buildReleaseParams(),
                price: isPaid ? Number(price) || 0 : 0,
                currency,
                hidden,
                season: season || undefined,
            });
            const slug = getSeriesSlug(seriesId);
            router.push(slug ? `/series/${slug}` : '/studio');
        } catch (err) {
            console.error('Failed to create episode:', err);
            setError(err instanceof Error ? err.message : 'Failed to create episode');
            setSubmitting(false);
        }
    }, [
        canProceedToReview,
        uploadState.uploadId,
        seriesId,
        title,
        description,
        releaseType,
        buildReleaseParams,
        isPaid,
        price,
        currency,
        hidden,
        season,
        router,
        getSeriesSlug,
    ]);

    return {
        step,
        // Series
        seriesId,
        setSeriesId,
        seriesOptions,
        seriesLoading,
        // Form fields
        title,
        setTitle,
        description,
        setDescription,
        releaseType,
        setReleaseType,
        scheduledDate,
        setScheduledDate,
        fundraiseAmount,
        setFundraiseAmount,
        season,
        setSeason,
        seasonOptions,
        newSeasonName,
        setNewSeasonName,
        showNewSeason,
        setShowNewSeason,
        handleAddSeason,
        hidden,
        setHidden,
        isPaid,
        setIsPaid,
        price,
        setPrice,
        currency,
        setCurrency,
        // Video
        videoFile,
        uploadState,
        handleFileDrop,
        handleRemoveVideo,
        // Navigation
        canProceedToReview,
        handleGoToReview,
        handleBack,
        // Submit
        submitting,
        error,
        handleSubmit,
    };
}
