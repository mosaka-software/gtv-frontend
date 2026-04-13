'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { EpisodeCard } from './EpisodeCard';
import { VideoPlayerModal } from './VideoPlayerModal';
import { useSeriesPageContext } from './SeriesPageContext';
import { useAuthContext } from '@/providers/AuthProvider';

interface EpisodeListProps {
    episodes: Episode[];
    seriesSlug: string;
}

const container = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
};

export function EpisodeList({ episodes, seriesSlug }: EpisodeListProps) {
    const { series, pendingUpload } = useSeriesPageContext();
    const { userId } = useAuthContext();
    const isOwner = !!userId && userId === series.owner_id;
    const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);

    const showPending = isOwner && !!pendingUpload;

    if (episodes.length === 0 && !showPending) {
        return (
            <p className="text-guillotine-text-secondary text-center py-8">
                No episodes yet.
            </p>
        );
    }

    return (
        <>
            <motion.div
                className="space-y-2 md:space-y-3"
                variants={container}
                initial="hidden"
                animate="show"
            >
                {showPending && (
                    <motion.div variants={item}>
                        <div className="p-5 rounded-xl bg-guillotine-bg-secondary/50 border border-guillotine-accent/20">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-guillotine-text truncate">
                                        {pendingUpload.title}
                                    </h3>
                                    <p className="text-sm text-guillotine-text-secondary mt-1">
                                        Video upload in progress&hellip;
                                    </p>
                                </div>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-guillotine-accent/15 text-guillotine-accent shrink-0 flex items-center gap-1.5">
                                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-guillotine-accent animate-pulse" />
                                    Uploading
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
                {episodes.map((episode) => (
                    <motion.div key={episode.id} variants={item}>
                        <EpisodeCard
                            episode={episode}
                            seriesSlug={seriesSlug}
                            isOwner={isOwner}
                            onClick={() => setActiveEpisode(episode)}
                        />
                    </motion.div>
                ))}
            </motion.div>

            {activeEpisode && (
                <VideoPlayerModal
                    episode={activeEpisode}
                    series={series}
                    seriesSlug={seriesSlug}
                    onClose={() => setActiveEpisode(null)}
                />
            )}
        </>
    );
}
