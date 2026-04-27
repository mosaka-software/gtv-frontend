'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { seriesService, getSupabase } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUploadContext } from '@/providers/VideoUploadProvider';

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
    const { startEpisodeUpload } = useVideoUploadContext();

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
    }, []);

    const handleFilmRemove = useCallback(() => {
        setFilmVideoFile(null);
    }, []);

    const slugValid = slug.length >= 3 && SLUG_REGEX.test(slug);
    const canSubmit = title.trim().length > 0 && slugValid && !submitting;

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

            // 3. Set film template + upload cover thumbnail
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

                await seriesService.updateDisplay(
                    series.id,
                    displayPayload as Parameters<typeof seriesService.updateDisplay>[1],
                );
            } catch (displayErr) {
                console.error('Display update failed:', displayErr);
            }

            const navigateTo = isDraft ? `/studio/${series.id}` : `/series/${series.slug}`;

            // 4. Kick off film episode upload via the global provider (non-blocking)
            if (filmVideoFile) {
                startEpisodeUpload(filmVideoFile, {
                    seriesId: series.id,
                    episodeTitle: series.title,
                    priceCents: filmPriceCents,
                });
            }

            // 5. Navigate immediately — no waiting screen
            router.push(navigateTo);
        } catch (err) {
            console.error('Failed to create film:', err);
            setError(err instanceof Error ? err.message : 'Failed to create film');
            setSubmitting(false);
        }
    }, [canSubmit, title, description, slug, coverFile, filmVideoFile, filmPriceCents, startEpisodeUpload, router]);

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
        filmUploadState: null, // upload managed by VideoUploadProvider
        handleFilmSelect,
        handleFilmRemove,
        filmPrice,
        setFilmPrice,
    };
}
