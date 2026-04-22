'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { seriesService, episodeService, ReleaseType, getSupabase } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUpload } from '@/hooks/useVideoUpload';
import { useToast } from '@/providers/ToastProvider';

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 50);
}

export function useCreateFilmPage() {
    const router = useRouter();
    const { userId, isLoading: authLoading } = useAuthContext();
    const { uploadState: filmUploadState, startUpload: startFilmUpload, resetUpload: resetFilmUpload } = useVideoUpload();
    const { showToast } = useToast();

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
    const [filmVideoFile, setFilmVideoFile] = useState<File | null>(null);
    const [filmPrice, setFilmPrice] = useState('0');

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

    // Toast when upload settles (skip the initial 'idle' status)
    const prevUploadStatus = useRef(filmUploadState.status);
    useEffect(() => {
        const prev = prevUploadStatus.current;
        const curr = filmUploadState.status;
        prevUploadStatus.current = curr;

        if (prev === curr) return;

        if (curr === 'success') {
            showToast('Film uploaded successfully!', 'success');
        } else if (curr === 'error') {
            showToast('Film upload failed. Please remove and try again.', 'error');
        }
    }, [filmUploadState.status, showToast]);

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

    const handleFilmSelect = useCallback((file: File) => {
        setFilmVideoFile(file);
        startFilmUpload(file);
    }, [startFilmUpload]);

    const handleFilmRemove = useCallback(() => {
        setFilmVideoFile(null);
        resetFilmUpload();
    }, [resetFilmUpload]);

    const slugValid = slug.length >= 3 && SLUG_REGEX.test(slug);
    // Allow submit as soon as uploadId is available — upload continues in background
    const canSubmit =
        title.trim().length > 0 &&
        slugValid &&
        !submitting &&
        (!filmVideoFile || !!filmUploadState.uploadId);

    const filmPriceCents = Math.round(parseFloat(filmPrice || '0') * 100);

    const _submit = useCallback(async (isDraft: boolean) => {
        if (!canSubmit) return;
        setError(null);
        setSubmitting(true);

        try {
            // 1. Create the series (films are stored as series)
            let series = await seriesService.create({
                title: title.trim(),
                description: description.trim(),
                slug,
            });

            // 2. Set draft status if needed
            if (isDraft) {
                series = await seriesService.update(series.id, { status: 'draft' });
            }

            // 3. Set film template + upload cover thumbnail (non-blocking, non-fatal)
            try {
                const displayPayload: Record<string, unknown> = { template: 'film' };

                if (coverFile) {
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
                        displayPayload.cover_url = publicUrl;
                    }
                }

                await seriesService.updateDisplay(series.id, displayPayload as Parameters<typeof seriesService.updateDisplay>[1]);
            } catch (displayErr) {
                console.error('Display update failed:', displayErr);
            }

            // 4. Create the film episode using the uploadId (available before upload completes)
            const navigateTo = isDraft ? `/studio/${series.id}` : `/series/${series.slug}`;

            if (filmVideoFile && filmUploadState.uploadId) {
                await episodeService.create({
                    series_id: series.id,
                    title: series.title,
                    description: series.description,
                    bunny_id: filmUploadState.uploadId,
                    release_type: ReleaseType.IMMEDIATE,
                    release_params: {},
                    price: filmPriceCents,
                    currency: 'usd',
                    hidden: false,
                });

                if (filmUploadState.status !== 'success') {
                    try {
                        sessionStorage.setItem(
                            `pending_upload_${series.id}`,
                            JSON.stringify({ title: series.title }),
                        );
                    } catch {
                        // sessionStorage unavailable — no-op
                    }
                }
            }

            router.push(navigateTo);
        } catch (err) {
            console.error('Failed to create film:', err);
            setError(err instanceof Error ? err.message : 'Failed to create film');
            setSubmitting(false);
        }
    }, [canSubmit, title, description, slug, coverFile, filmVideoFile, filmUploadState, filmPriceCents, router]);

    const handleSubmit = useCallback(() => _submit(false), [_submit]);
    const handleSaveDraft = useCallback(() => _submit(true), [_submit]);

    return {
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
        coverFile,
        coverPreviewUrl,
        handleCoverSelect,
        handleCoverRemove,
        filmVideoFile,
        filmUploadState,
        handleFilmSelect,
        handleFilmRemove,
        filmPrice,
        setFilmPrice,
    };
}
