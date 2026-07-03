'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ReleaseType } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUploadContext } from '@/providers/VideoUploadProvider';
import { useSeriesOptions } from '@/hooks/useSeriesOptions';
import { useStripeStatus } from '@/queries/useStripeStatus';

export type Step = 'details' | 'review';

export function useCreateEpisodePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { userId, isLoading: authLoading } = useAuthContext();
    const { startEpisodeUpload } = useVideoUploadContext();
    const { seriesOptions, getSeasonOptions, getSeriesSlug, addSeason, isLoading: seriesLoading } = useSeriesOptions();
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

    const seasonOptions = seriesId ? getSeasonOptions(seriesId) : [];

    const handleFileDrop = useCallback((file: File) => {
        // The upload itself starts on publish (handed to the global provider), so
        // the form fills without a half-finished upload in flight, and the
        // progress toast then tracks it across navigation — same as the film flow.
        setVideoFile(file);
    }, []);

    const handleRemoveVideo = useCallback(() => {
        setVideoFile(null);
    }, []);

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

    const handleSubmit = useCallback(() => {
        if (!canProceedToReview || !videoFile) return;

        // Guard release-type sub-fields before kicking off the upload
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

        // Hand the upload to the global provider: it uploads in the background,
        // creates the episode when the bytes land, then polls Bunny and drives the
        // cross-page status toast (and the series page's placeholder card). We
        // navigate immediately — the provider is mounted at the layout root and
        // persists across the navigation. Upload/creation failures surface via the
        // provider's own toast, so there's no create call to await here.
        startEpisodeUpload(videoFile, {
            seriesId: Number(seriesId),
            episodeTitle: title.trim(),
            priceCents: isPaid ? Math.round((Number(price) || 0) * 100) : 0,
            description: description.trim(),
            releaseType,
            releaseParams: buildReleaseParams(),
            season: season || undefined,
            currency,
            hidden,
        });

        const slug = getSeriesSlug(seriesId);
        router.push(slug ? `/series/${slug}` : '/studio');
    }, [
        canProceedToReview,
        videoFile,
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
        startEpisodeUpload,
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
