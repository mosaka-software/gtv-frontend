'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { seriesService, getSupabase, analyticsService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUploadContext } from '@/providers/VideoUploadProvider';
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
    const { startEpisodeUpload } = useVideoUploadContext();

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Cover thumbnail
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);

    // Pilot episode video (file only — upload managed by VideoUploadProvider)
    const [pilotVideoFile, setPilotVideoFile] = useState<File | null>(null);
    const [pilotPrice, setPilotPrice] = useState('0');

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
    }, []);

    const handlePilotRemove = useCallback(() => {
        setPilotVideoFile(null);
    }, []);

    const slugValid = slug.length >= 3 && SLUG_REGEX.test(slug);
    const canSubmit = title.trim().length > 0 && slugValid && !submitting;

    const pilotPriceCents = Math.round(parseFloat(pilotPrice || '0') * 100);

    const _submit = useCallback(async (isDraft: boolean) => {
        if (!canSubmit) return;
        setError(null);
        setSubmitting(true);

        try {
            // 1. Create the series
            let series = await seriesService.create({
                title: title.trim(),
                description: description.trim(),
                slug,
            });
            analyticsService.track(
                'series_created',
                {
                    series_id: series.id,
                    slug,
                    is_draft: isDraft,
                    has_pilot: !!pilotVideoFile,
                },
                userId,
            );

            // 2. Set draft status if needed
            if (isDraft) {
                series = await seriesService.update(series.id, { status: 'draft' });
            }

            // 3. Upload cover thumbnail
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
                    console.error('Cover upload failed:', coverErr);
                }
            }

            const navigateTo = isDraft ? `/studio/${series.id}` : `/series/${series.slug}`;

            // 4. Kick off pilot episode upload via the global provider (non-blocking)
            //    The upload and episode creation continue even after navigation.
            if (pilotVideoFile) {
                startEpisodeUpload(pilotVideoFile, {
                    seriesId: series.id,
                    episodeTitle: `${series.title} - Pilot`,
                    priceCents: pilotPriceCents,
                });
            }

            // 5. Navigate immediately — no waiting screen
            router.push(navigateTo);
        } catch (err) {
            console.error('Failed to create series:', err);
            const message = err instanceof Error ? err.message : 'Failed to create series';
            analyticsService.trackError('series_create_failed', message, {
                endpoint: 'seriesService.create',
                userId,
                stack: err instanceof Error ? err.stack : undefined,
            });
            setError(message);
            setSubmitting(false);
        }
    }, [canSubmit, title, description, slug, coverFile, pilotVideoFile, pilotPriceCents, startEpisodeUpload, router, userId]);

    const handleSubmit = useCallback(() => _submit(false), [_submit]);
    const handleSaveDraft = useCallback(() => _submit(true), [_submit]);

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
        handleSaveDraft,
        // Cover
        coverFile,
        coverPreviewUrl,
        handleCoverSelect,
        handleCoverRemove,
        // Pilot video
        pilotVideoFile,
        pilotUploadState: null, // upload now managed by VideoUploadProvider
        handlePilotSelect,
        handlePilotRemove,
        pilotPrice,
        setPilotPrice,
        // No waiting screen state needed
        createdSeries: null,
    };
}
