'use client';

import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { ReleaseType, formatPrice, parseReleaseKwargs, formatScheduledDate } from '@guillotine/shared';

interface EpisodeCardProps {
    episode: Episode;
    seriesSlug: string;
    isOwner?: boolean;
    onClick: () => void;
}

export function EpisodeCard({ episode, isOwner, onClick }: EpisodeCardProps) {
    const releaseKwargs = parseReleaseKwargs(episode.release_kwargs);

    const renderReleaseBadge = () => {
        if (episode.released) {
            return <span className="text-[11px] px-2 py-0.5 rounded-full bg-guillotine-accent/15 text-guillotine-accent">Available</span>;
        }
        switch (episode.release_type) {
            case ReleaseType.DATE:
                return (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400">
                        {releaseKwargs.scheduled_release_ts
                            ? formatScheduledDate(releaseKwargs.scheduled_release_ts)
                            : 'Scheduled'}
                    </span>
                );
            case ReleaseType.FUNDRAISE:
                return <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">Fundraising</span>;
            case ReleaseType.UNRELEASED:
                return <span className="text-[11px] px-2 py-0.5 rounded-full bg-guillotine-text-secondary/15 text-guillotine-text-secondary">Coming Soon</span>;
            default:
                return null;
        }
    };

    return (
        <motion.div
            className="p-5 rounded-xl bg-guillotine-bg-secondary/50 hover:bg-guillotine-bg-secondary transition-colors duration-200 cursor-pointer"
            whileHover={{ scale: 1.01, y: -2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={onClick}
        >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-guillotine-text truncate">
                            {episode.title}
                        </h3>
                        <p className="text-sm text-guillotine-text-secondary mt-1 line-clamp-2">
                            {episode.description}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                        {isOwner ? (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 flex items-center gap-1">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                                Watch
                            </span>
                        ) : (
                            <>
                                {renderReleaseBadge()}
                                {episode.price != null && episode.price > 0 && (
                                    <span className="text-sm font-medium text-guillotine-text">
                                        {formatPrice(episode.price, episode.currency)}
                                    </span>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
    );
}
