'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { paymentService } from '@guillotine/shared';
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
    const [checkingOutId, setCheckingOutId] = useState<number | null>(null);

    const handleEpisodeClick = async (episode: Episode) => {
        const isPurchasable = episode.released && !episode.has_access && !!episode.price && episode.price > 0;

        if (!isOwner && isPurchasable) {
            setCheckingOutId(episode.id);
            try {
                const origin = window.location.origin;
                const cancelUrl = `${origin}/series/${seriesSlug}`;

                let checkout_url: string;
                if (userId) {
                    ({ checkout_url } = await paymentService.createCheckoutSession({
                        customer_id: userId,
                        creator_id: series.owner_id,
                        series_id: episode.series_id,
                        content_id: episode.id,
                        content_type: 'episode',
                        title: episode.title,
                        price: episode.price!,
                        currency: episode.currency,
                        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&series_slug=${encodeURIComponent(seriesSlug)}&episode_id=${episode.id}`,
                        cancel_url: cancelUrl,
                    }));
                } else {
                    const guestId = `guest_${crypto.randomUUID()}`;
                    sessionStorage.setItem('gtv_guest_checkout_id', guestId);
                    ({ checkout_url } = await paymentService.createGuestCheckoutSession({
                        guest_id: guestId,
                        creator_id: series.owner_id,
                        series_id: episode.series_id,
                        content_id: episode.id,
                        content_type: 'episode',
                        title: episode.title,
                        price: episode.price!,
                        currency: episode.currency,
                        success_url: `${origin}/series/${seriesSlug}?purchase_success=1&guest=1&episode_id=${episode.id}&session_id={CHECKOUT_SESSION_ID}`,
                        cancel_url: cancelUrl,
                    }));
                }
                window.location.href = checkout_url;
            } catch {
                // Fall back to the modal on error (e.g. Stripe not connected)
                setCheckingOutId(null);
                setActiveEpisode(episode);
            }
            return;
        }

        setActiveEpisode(episode);
    };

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
                            isCheckingOut={checkingOutId === episode.id}
                            onClick={() => handleEpisodeClick(episode)}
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
