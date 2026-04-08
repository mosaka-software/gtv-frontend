'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { seriesService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';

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

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

    const handleSlugChange = useCallback((value: string) => {
        setSlugManuallyEdited(true);
        setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
    }, []);

    const slugValid = slug.length >= 3 && SLUG_REGEX.test(slug);
    const canSubmit = title.trim().length > 0 && slugValid && !submitting;

    const handleSubmit = useCallback(async () => {
        if (!canSubmit) return;
        setError(null);
        setSubmitting(true);

        try {
            const series = await seriesService.create({
                title: title.trim(),
                description: description.trim(),
                slug,
            });
            router.push(`/series/${series.slug}`);
        } catch (err) {
            console.error('Failed to create series:', err);
            setError(err instanceof Error ? err.message : 'Failed to create series');
            setSubmitting(false);
        }
    }, [canSubmit, title, description, slug, router]);

    return {
        title,
        setTitle,
        slug,
        handleSlugChange,
        description,
        setDescription,
        submitting,
        error,
        slugValid,
        canSubmit,
        handleSubmit,
    };
}
