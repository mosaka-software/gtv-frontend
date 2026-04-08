import type { Metadata } from 'next';
import type { Series } from '@guillotine/shared/services/series';
import type { Episode } from '@guillotine/shared/services/episode';
import { EpisodePageClient } from './EpisodePageClient';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://gtv-backend-production.up.railway.app';

async function fetchEpisode(episodeId: string): Promise<Episode | null> {
    try {
        const res = await fetch(`${API_BASE}/episode/${episodeId}`, { next: { revalidate: 60 } });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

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
    params: Promise<{ slug: string; episodeId: string }>;
}): Promise<Metadata> {
    const { slug, episodeId } = await params;
    const [episode, series] = await Promise.all([
        fetchEpisode(episodeId),
        fetchSeriesBySlug(slug),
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
            images: [{ url: series ? `/api/og/series/${series.id}/episode/${episodeId}` : `/api/og/episode/${episodeId}` }],
            type: 'video.episode',
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description: episode.description,
            images: [series ? `/api/og/series/${series.id}/episode/${episodeId}` : `/api/og/episode/${episodeId}`],
        },
    };
}

export default async function EpisodePage({
    params,
}: {
    params: Promise<{ slug: string; episodeId: string }>;
}) {
    const { slug, episodeId } = await params;
    const [episode, series] = await Promise.all([
        fetchEpisode(episodeId),
        fetchSeriesBySlug(slug),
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
            seriesSlug={slug}
        />
    );
}
