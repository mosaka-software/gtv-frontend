'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { seriesService, episodeService, ReleaseType, getSupabase } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUpload } from '@/hooks/useVideoUpload';
import type { Series } from '@guillotine/shared';

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 50);
}

export function useCreateSeriesPage() {
    const router = useRouter();
    const { userId, isLoading: authLoading } = useAuthContext();
    const { uploadState: pilotUploadState, startUpload: startPilotUpload, resetUpload: resetPilotUpload } = useVideoUpload();

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Cover thumbnail
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);

    // Pilot episode video
    const [pilotVideoFile, setPilotVideoFile] = useState<File | null>(null);

    // Tracks the series once created (used for async pilot episode creation after upload)
    const [createdSeries, setCreatedSeries] = useState<Series | null>(null);
    const pilotEpisodeCreatedRef = useRef(false);

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !userId) {
            router.replace('/sign-in');
        }
    }, [authLoading, userId, router]);

    // Auto-generate slug from title
    useEffect(() => {
        if (!slugManuallyEdited) {
            setSlug(slugify(title));
        }
    }, [title, slugManuallyEdited]);

    // Clean up cover preview URL on unmount
    useEffect(() => {
        return () => {
            if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
        };
    }, [coverPreviewUrl]);

    // Once the series is created and the pilot upload finishes, create the episode and navigate
    useEffect(() => {
        if (!createdSeries || !pilotVideoFile || pilotEpisodeCreatedRef.current) return;
        if (pilotUploadState.status === 'success' && pilotUploadState.uploadId) {
            pilotEpisodeCreatedRef.current = true;
            episodeService.create({
                series_id: createdSeries.id,
                title: `${createdSeries.title} - Pilot`,
                description: '',
                bunny_id: pilotUploadState.uploadId,
                release_type: ReleaseType.IMMEDIATE,
                release_params: {},
                price: 0,
                currency: 'usd',
                hidden: false,
            }).then(() => {
                router.push(`/series/${createdSeries.slug}`);
            }).catch((err) => {
                console.error('Failed to create pilot episode:', err);
                // Still navigate — series was created successfully
                router.push(`/series/${createdSeries.slug}`);
            });
        }
    }, [createdSeries, pilotVideoFile, pilotUploadState.status, pilotUploadState.uploadId, router]);

    const handleSlugChange = useCallback((value: string) => {
        setSlugManuallyEdited(true);
        setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
    }, []);

    const handleCoverSelect = useCallback((file: File) => {
        if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
        setCoverFile(file);
        setCoverPreviewUrl(URL.createObjectURL(file));
    }, [coverPreviewUrl]);

    const handleCoverRemove = useCallback(() => {
        if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
        setCoverFile(null);
        setCoverPreviewUrl(null);
    }, [coverPreviewUrl]);

    const handlePilotSelect = useCallback((file: File) => {
        setPilotVideoFile(file);
        startPilotUpload(file);
    }, [startPilotUpload]);

    const handlePilotRemove = useCallback(() => {
        setPilotVideoFile(null);
        resetPilotUpload();
    }, [resetPilotUpload]);

    const slugValid = slug.length >= 3 && SLUG_REGEX.test(slug);
    const canSubmit = title.trim().length > 0 && slugValid && !submitting && !createdSeries;

    const handleSubmit = useCallback(async () => {
        if (!canSubmit) return;
        setError(null);
        setSubmitting(true);

        try {
            // 1. Create the series
            const series = await seriesService.create({
                title: title.trim(),
                description: description.trim(),
                slug,
            });

            // 2. Upload cover thumbnail (needs series.id for storage path)
            if (coverFile) {
                try {
                    const supabase = getSupabase();
                    const ext = coverFile.name.split('.').pop() ?? 'jpg';
                    const path = `${series.id}/cover.${ext}`;
                    const { data, error: uploadErr } = await supabase.storage
                        .from('media_assets')
                        .upload(path, coverFile, { upsert: true });
                    if (!uploadErr && data) {
                        const { data: { publicUrl } } = supabase.storage
                            .from('media_assets')
                            .getPublicUrl(data.path);
                        await seriesService.updateDisplay(series.id, { cover_url: publicUrl });
                    }
                } catch (coverErr) {
                    // Non-fatal: series is created, cover can be set later
                    console.error('Cover upload failed:', coverErr);
                }
            }

            // 3. Handle pilot episode
            if (!pilotVideoFile) {
                // No pilot — navigate immediately
                router.push(`/series/${series.slug}`);
                return;
            }

            if (pilotUploadState.status === 'success' && pilotUploadState.uploadId) {
                // Upload already done — create episode now and navigate
                pilotEpisodeCreatedRef.current = true;
                await episodeService.create({
                    series_id: series.id,
                    title: `${series.title} - Pilot`,
                    description: '',
                    bunny_id: pilotUploadState.uploadId,
                    release_type: ReleaseType.IMMEDIATE,
                    release_params: {},
                    price: 0,
                    currency: 'usd',
                    hidden: false,
                });
                router.push(`/series/${series.slug}`);
                return;
            }

            // Upload still in progress — set createdSeries so the useEffect can
            // watch for upload completion and then create the episode + navigate
            setCreatedSeries(series);
            setSubmitting(false);
        } catch (err) {
            console.error('Failed to create series:', err);
            setError(err instanceof Error ? err.message : 'Failed to create series');
            setSubmitting(false);
        }
    }, [canSubmit, title, description, slug, coverFile, pilotVideoFile, pilotUploadState, router]);

    return {
        // Core fields
        title,
        setTitle,
        slug,
        handleSlugChange,
        description,
        setDescription,
        slugValid,
        canSubmit,
        submitting,
        error,
        handleSubmit,
        // Cover
        coverFile,
        coverPreviewUrl,
        handleCoverSelect,
        handleCoverRemove,
        // Pilot video
        pilotVideoFile,
        pilotUploadState,
        handlePilotSelect,
        handlePilotRemove,
        // Post-creation state (series created, waiting for pilot upload)
        createdSeries,
    };
}
