import type { Metadata } from 'next';
import type { Series } from '@guillotine/shared/services/series';
import { SeriesPageClient } from './SeriesPageClient';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://gtv-backend-production.up.railway.app';

async function fetchSeriesBySlug(slug: string): Promise<Series | null> {
    try {
        const res = await fetch(`${API_BASE}/series/by-slug/${slug}`, { next: { revalidate: 60 } });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const series = await fetchSeriesBySlug(slug);

    if (!series) {
        return { title: 'Series Not Found | Guillotine' };
    }

    return {
        title: `${series.title} | Guillotine`,
        description: series.description,
        openGraph: {
            title: series.title,
            description: series.description,
            images: [{ url: `/api/og/series/${series.id}` }],
            type: 'website',
        },
        twitter: {
            card: 'summary_large_image',
            title: series.title,
            description: series.description,
            images: [`/api/og/series/${series.id}`],
        },
    };
}

export default async function SeriesPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const series = await fetchSeriesBySlug(slug);

    if (!series) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-guillotine-text-secondary text-lg">Series not found.</p>
            </div>
        );
    }

    return <SeriesPageClient series={series} />;
}
