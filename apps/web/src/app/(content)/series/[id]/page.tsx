import type { Metadata } from 'next';
import type { Series } from '@guillotine/shared/services/series';
import { SeriesPageClient } from './SeriesPageClient';
import { MOCK_SERIES } from './mock-data';

const API_BASE = 'https://gtv-backend-fastapi-production.up.railway.app';
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

async function fetchSeries(id: string): Promise<Series | null> {
    if (USE_MOCK) return MOCK_SERIES[id] ?? null;
    try {
        const res = await fetch(`${API_BASE}/series/by-id/${id}`, { next: { revalidate: 60 } });
        if (!res.ok) return MOCK_SERIES[id] ?? null;
        return res.json();
    } catch {
        return MOCK_SERIES[id] ?? null;
    }
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>;
}): Promise<Metadata> {
    const { id } = await params;
    const series = await fetchSeries(id);

    if (!series) {
        return { title: 'Series Not Found | Guillotine' };
    }

    return {
        title: `${series.title} | Guillotine`,
        description: series.description,
        openGraph: {
            title: series.title,
            description: series.description,
            images: [{ url: `/api/og/series/${id}` }],
            type: 'website',
        },
        twitter: {
            card: 'summary_large_image',
            title: series.title,
            description: series.description,
            images: [`/api/og/series/${id}`],
        },
    };
}

export default async function SeriesPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const series = await fetchSeries(id);

    if (!series) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-guillotine-text-secondary text-lg">Series not found.</p>
            </div>
        );
    }

    return <SeriesPageClient series={series} seriesId={id} />;
}
