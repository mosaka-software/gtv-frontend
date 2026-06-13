'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { episodeService, ReleaseType, analyticsService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUpload } from '@/hooks/useVideoUpload';
import { useSeriesOptions } from '@/hooks/useSeriesOptions';
import { useToast } from '@/providers/ToastProvider';
import { useStripeStatus } from '@/queries/useStripeStatus';

export type Step = 'details' | 'review';

export function useCreateEpisodePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { userId, isLoading: authLoading } = useAuthContext();
    const { uploadState, startUpload, resetUpload } = useVideoUpload();
    const { seriesOptions, getSeasonOptions, getSeriesSlug, addSeason, isLoading: seriesLoading } = useSeriesOptions();
    const { showToast } = useToast();
    const { data: stripeStatus } = useStripeStatus(userId ?? null);
    const canAcceptPayments = !!stripeStatus?.charges_enabled;

    const [step, setStep] = useState<Step>('details');
    const isFilm = searchParams.get('template') === 'film';

    // Form fields
    const [seriesId, setSeriesId] = useState(() => searchParams.get('seriesId') ?? '');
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

    // Toast when upload settles (skip the initial 'idle' status)
    const prevUploadStatus = useRef(uploadState.status);
    useEffect(() => {
        const prev = prevUploadStatus.current;
        const curr = uploadState.status;
        prevUploadStatus.current = curr;

        if (prev === curr) return;

        if (curr === 'success') {
            showToast('Video uploaded successfully!', 'success');
        } else if (curr === 'error') {
            showToast('Video upload failed. Please remove and try again.', 'error');
        }
    }, [uploadState.status, showToast]);

    const seasonOptions = seriesId ? getSeasonOptions(seriesId) : [];

    const handleFileDrop = useCallback(
        (file: File) => {
            setVideoFile(file);
            // Pass the user-supplied title so Bunny's library entry is browsable.
            // The user can drop a video before typing a title — in that case the
            // hook falls back to a timestamp.
            startUpload(file, title);
        },
        [startUpload, title],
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

    const handleReleaseTypeChange = useCallback((type: ReleaseType) => {
        setReleaseType(type);
        if (type !== ReleaseType.DATE) setScheduledDate('');
        if (type !== ReleaseType.FUNDRAISE) setFundraiseAmount('');
    }, []);

    const releaseDateValid =
        releaseType !== ReleaseType.DATE || (!!scheduledDate && new Date(scheduledDate).getTime() > Date.now());
    const fundraiseValid =
        releaseType !== ReleaseType.FUNDRAISE || (!!fundraiseAmount && Number(fundraiseAmount) > 0);

    const canProceedToReview =
        seriesId &&
        title.trim() &&
        videoFile &&
        uploadState.uploadId &&
        releaseDateValid &&
        fundraiseValid;

    const handleGoToReview = useCallback(() => {
        if (canProceedToReview) setStep('review');
    }, [canProceedToReview]);

    const handleBack = useCallback(() => {
        setStep('details');
    }, []);

    const buildReleaseParams = useCallback((): Record<string, unknown> => {
        // Always include fundraise_amount (default 0) — backend compares it against
        // series.fundraise_baseline and throws if the field is absent (None >= int).
        const params: Record<string, unknown> = { fundraise_amount: 0 };

        if (releaseType === ReleaseType.DATE && scheduledDate) {
            params.scheduled_release_ts = Math.floor(new Date(scheduledDate).getTime() / 1000);
        }
        if (releaseType === ReleaseType.FUNDRAISE) {
            // Backend stores and compares amounts in cents, matching mobile behaviour.
            params.fundraise_amount = Math.round((Number(fundraiseAmount) || 0) * 100);
        }

        return params;
    }, [releaseType, scheduledDate, fundraiseAmount]);

    const handleSubmit = useCallback(async () => {
        if (!canProceedToReview || !uploadState.uploadId) return;

        // Guard release-type sub-fields before hitting the API
        if (releaseType === ReleaseType.DATE) {
            if (!scheduledDate) {
                setError('Please select a scheduled release date.');
                return;
            }
            if (new Date(scheduledDate).getTime() <= Date.now()) {
                setError('Scheduled release date must be in the future.');
                return;
            }
        }
        if (releaseType === ReleaseType.FUNDRAISE) {
            const goal = Number(fundraiseAmount);
            if (!fundraiseAmount || isNaN(goal) || goal <= 0) {
                setError('Please enter a valid fundraising goal.');
                return;
            }
        }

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
                price: isPaid ? Math.round((Number(price) || 0) * 100) : 0,
                currency,
                hidden,
                season: season || undefined,
            });
            analyticsService.track('episode_published', {
                series_id: Number(seriesId),
                bunny_id: uploadState.uploadId,
                release_type: releaseType,
                is_paid: isPaid,
                price_cents: isPaid ? Math.round((Number(price) || 0) * 100) : 0,
                upload_finished: uploadState.status === 'success',
            });
            // If the video is still uploading, leave a marker so the series page
            // can show a placeholder card while the upload finishes.
            if (uploadState.status !== 'success') {
                try {
                    sessionStorage.setItem(
                        `pending_upload_${seriesId}`,
                        JSON.stringify({ title: title.trim() }),
                    );
                } catch {
                    // sessionStorage unavailable — no-op
                }
            }
            const slug = getSeriesSlug(seriesId);
            const dest = slug ? `/series/${slug}` : '/studio';
            router.push(dest);
            router.refresh();
        } catch (err) {
            console.error('Failed to create episode:', err);
            const message = err instanceof Error ? err.message : 'Failed to create episode';
            analyticsService.trackError('episode_publish_failed', message, {
                endpoint: 'episodeService.create',
                stack: err instanceof Error ? err.stack : undefined,
            });
            setError(message);
            setSubmitting(false);
        }
    }, [
        canProceedToReview,
        uploadState.uploadId,
        uploadState.status,
        seriesId,
        title,
        description,
        releaseType,
        scheduledDate,
        fundraiseAmount,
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
        isFilm,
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
        handleReleaseTypeChange,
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
        // Stripe
        canAcceptPayments,
        // Submit
        submitting,
        error,
        handleSubmit,
    };
}
