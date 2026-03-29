import type { Metadata } from 'next';
import type { Series } from '@guillotine/shared/services/series';
import type { Episode } from '@guillotine/shared/services/episode';
import { EpisodePageClient } from './EpisodePageClient';
import { MOCK_SERIES, MOCK_EPISODES_BY_ID } from '../../mock-data';

const API_BASE = 'https://gtv-backend-fastapi-production.up.railway.app';
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

async function fetchEpisode(episodeId: string): Promise<Episode | null> {
    if (USE_MOCK) return MOCK_EPISODES_BY_ID[episodeId] ?? null;
    try {
        const res = await fetch(`${API_BASE}/episode/${episodeId}`, { next: { revalidate: 60 } });
        if (!res.ok) return MOCK_EPISODES_BY_ID[episodeId] ?? null;
        return res.json();
    } catch {
        return MOCK_EPISODES_BY_ID[episodeId] ?? null;
    }
}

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
    params: Promise<{ id: string; episodeId: string }>;
}): Promise<Metadata> {
    const { id, episodeId } = await params;
    const [episode, series] = await Promise.all([
        fetchEpisode(episodeId),
        fetchSeries(id),
    ]);

    if (!episode) {
        return { title: 'Episode Not Found | Guillotine' };
    }

    const title = series
        ? `${episode.title} — ${series.title}`
        : episode.title;

    return {
        title: `${title} | Guillotine`,
        description: episode.description,
        openGraph: {
            title,
            description: episode.description,
            images: [{ url: `/api/og/series/${id}/episode/${episodeId}` }],
            type: 'video.episode',
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description: episode.description,
            images: [`/api/og/series/${id}/episode/${episodeId}`],
        },
    };
}

export default async function EpisodePage({
    params,
}: {
    params: Promise<{ id: string; episodeId: string }>;
}) {
    const { id, episodeId } = await params;
    const [episode, series] = await Promise.all([
        fetchEpisode(episodeId),
        fetchSeries(id),
    ]);

    if (!episode) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-guillotine-text-secondary text-lg">Episode not found.</p>
            </div>
        );
    }

    return (
        <EpisodePageClient
            episode={episode}
            series={series}
            seriesId={id}
        />
    );
}
