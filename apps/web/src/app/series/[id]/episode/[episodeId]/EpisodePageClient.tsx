'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Episode, Series } from '@guillotine/shared';
import { ReleaseType, episodeService } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { VideoPlayer } from '@/components/video/VideoPlayer';
import { CheckoutButton } from '@/components/payment/CheckoutButton';
import { FundraiseProgress } from '@/components/payment/FundraiseProgress';
import { AppDownloadBanner } from '@/components/shared/AppDownloadBanner';
import { useAuthContext } from '@/providers/AuthProvider';
import { getSeriesGradient } from '@/lib/seriesGradient';

interface EpisodePageClientProps {
    episode: Episode;
    series: Series | null;
    seriesId: string;
}

export function EpisodePageClient({ episode, series, seriesId }: EpisodePageClientProps) {
    const { userId } = useAuthContext();
    const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
    const gradient = series ? getSeriesGradient(series.title) : null;

    const canPlay = episode.has_access && episode.released;

    useEffect(() => {
        if (canPlay && userId) {
            episodeService
                .getEpisodePlaybackUri(episode.id)
                .then((res) => setPlaybackUrl(res.url))
                .catch(() => {});
        }
    }, [canPlay, userId, episode.id]);

    return (
        <AppShell heroMode>
            {/* Mini gradient hero */}
            <section className="relative h-[30vh] overflow-hidden">
                {gradient && (
                    <>
                        <div
                            className="absolute inset-0"
                            style={{ background: gradient.hero }}
                        />
                        <div
                            className="absolute top-5 right-10 w-[400px] h-[400px] rounded-full opacity-15 blur-3xl"
                            style={{ backgroundColor: gradient.accent }}
                        />
                    </>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            </section>

            {/* Content overlapping hero */}
            <motion.div
                className="max-w-[1000px] mx-auto px-5 md:px-10 -mt-16 relative z-10 pb-16"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
            >
                {series && (
                    <Link
                        href={`/series/${seriesId}`}
                        className="text-guillotine-text-secondary hover:text-guillotine-text text-sm mb-4 inline-block transition-colors"
                    >
                        &larr; {series.title}
                    </Link>
                )}

                {canPlay && <VideoPlayer src={playbackUrl} className="mb-8" />}

                <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
                    {episode.title}
                </h1>
                <p className="text-guillotine-text-secondary text-lg mb-8">
                    {episode.description}
                </p>

                {episode.release_type === ReleaseType.FUNDRAISE &&
                    !episode.released && (
                        <div className="mb-8">
                            <FundraiseProgress episode={episode} />
                        </div>
                    )}

                {episode.released && !episode.has_access && series && (
                    <div className="p-6 mb-8 rounded-xl bg-guillotine-bg-secondary/50">
                        <p className="text-guillotine-text-secondary mb-4">
                            Purchase this episode to watch.
                        </p>
                        <CheckoutButton
                            episode={episode}
                            creatorId={series.owner_id}
                        />
                    </div>
                )}

                {!userId && episode.released && (
                    <div className="p-6 mb-8 rounded-xl bg-guillotine-bg-secondary/50">
                        <p className="text-guillotine-text-secondary mb-3">
                            Sign in to purchase and watch this episode.
                        </p>
                        <Link
                            href="/sign-in"
                            className="text-guillotine-accent hover:text-guillotine-accent-hover font-medium transition-colors"
                        >
                            Sign in &rarr;
                        </Link>
                    </div>
                )}

                <div className="mt-12">
                    <AppDownloadBanner />
                </div>
            </motion.div>
        </AppShell>
    );
}
