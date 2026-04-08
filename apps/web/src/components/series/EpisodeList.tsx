'use client';

import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { EpisodeCard } from './EpisodeCard';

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
    if (episodes.length === 0) {
        return (
            <p className="text-guillotine-text-secondary text-center py-8">
                No episodes yet.
            </p>
        );
    }

    return (
        <motion.div
            className="space-y-2 md:space-y-3"
            variants={container}
            initial="hidden"
            animate="show"
        >
            {episodes.map((episode) => (
                <motion.div key={episode.id} variants={item}>
                    <EpisodeCard episode={episode} seriesSlug={seriesSlug} />
                </motion.div>
            ))}
        </motion.div>
    );
}
