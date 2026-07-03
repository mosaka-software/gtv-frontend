'use client';

import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { ReleaseType, formatPrice, parseReleaseKwargs, formatScheduledDate } from '@guillotine/shared';
import { useVideoProcessingStatus } from '@/hooks/useVideoProcessingStatus';

interface EpisodeCardProps {
    episode: Episode;
    seriesSlug: string;
    isOwner?: boolean;
    isCheckingOut?: boolean;
    /** Hint from the list that this episode is the one currently being
     *  processed by the global upload provider — shows the processing badge
     *  immediately, before the per-card poll has returned its first result. */
    forceProcessing?: boolean;
    onClick: () => void;
}

export function EpisodeCard({ episode, isOwner, isCheckingOut, forceProcessing, onClick }: EpisodeCardProps) {
    const releaseKwargs = parseReleaseKwargs(episode.release_kwargs);

    const isPurchasable = episode.released && !episode.has_access && !!episode.price && episode.price > 0;

    // Mirror FilmSpotlight: gate the owner's "Watch" on Bunny encoding status so
    // a still-transcoding episode doesn't look ready (it would 404 on play). The
    // status endpoint reads a cached DB column for already-ready videos, so this
    // is a cheap one-shot poll per card that stops as soon as it reads 'ready'.
    // Owner-only, matching the film hero. `null` (first poll pending) is treated
    // as ready so already-encoded episodes don't flash "Processing" on load;
    // `forceProcessing` covers the freshly-uploaded episode before its first poll.
    const processingStatus = useVideoProcessingStatus(episode.id, !!isOwner);
    const isProcessing = !!isOwner && (forceProcessing || processingStatus === 'processing');

    const renderBadge = () => {
        if (isOwner) {
            if (isProcessing) {
                return (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60 flex items-center gap-1.5">
                        <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Processing
                    </span>
                );
            }
            return (
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60 flex items-center gap-1">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                    Watch
                </span>
            );
        }

        if (isPurchasable) {
            return (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-guillotine-accent text-guillotine-bg font-semibold">
                    {isCheckingOut ? 'Loading…' : `Buy · ${formatPrice(episode.price!, episode.currency)}`}
                </span>
            );
        }

        if (episode.released) {
            // User has access (purchased or free)
            return <span className="text-xs px-2 py-0.5 rounded-full bg-guillotine-accent/15 text-guillotine-accent">Available</span>;
        }

        switch (episode.release_type) {
            case ReleaseType.DATE:
                return (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400">
                        {releaseKwargs.scheduled_release_ts
                            ? formatScheduledDate(releaseKwargs.scheduled_release_ts)
                            : 'Scheduled'}
                    </span>
                );
            case ReleaseType.FUNDRAISE:
                return <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">Fundraising</span>;
            case ReleaseType.UNRELEASED:
                return <span className="text-xs px-2 py-0.5 rounded-full bg-guillotine-text-secondary/15 text-guillotine-text-secondary">Coming Soon</span>;
            default:
                return null;
        }
    };

    return (
        <motion.div
            className={`p-5 rounded-xl bg-guillotine-bg-secondary/50 transition-colors duration-200 ${
                isProcessing ? 'cursor-default' : 'hover:bg-guillotine-bg-secondary cursor-pointer'
            }`}
            whileHover={isProcessing ? undefined : { scale: 1.01, y: -2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={isProcessing ? undefined : onClick}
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
                    {renderBadge()}
                </div>
            </div>
        </motion.div>
    );
}
