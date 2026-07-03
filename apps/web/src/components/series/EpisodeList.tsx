'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { paymentService } from '@guillotine/shared';
import { EpisodeCard } from './EpisodeCard';
import { VideoPlayerModal } from './VideoPlayerModal';
import { useSeriesPageContext } from './SeriesPageContext';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoUploadContext } from '@/providers/VideoUploadProvider';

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
    const { pendingEpisode } = useVideoUploadContext();
    const isOwner = !!userId && userId === series.owner_id;
    const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
    const [checkingOutId, setCheckingOutId] = useState<number | null>(null);

    // The in-flight upload for THIS series, tracked by the global provider — the
    // same source that drives the bottom-right status toast. Reading it here is
    // what keeps the episode list in sync with that toast (the create-series
    // pilot path uploads through the provider but never writes the legacy
    // sessionStorage marker, so without this a fresh series showed "No episodes
    // yet" while the toast said "Uploading…"). Mirrors FilmSpotlight's activeUpload.
    const activeUpload =
        pendingEpisode && pendingEpisode.seriesId === series.id ? pendingEpisode : null;

    // Has the active upload's episode row landed in the fetched list yet? The
    // provider creates the row and invalidates the query, but the refetch is
    // async — so there's a window where status is 'processing' but the row isn't
    // here yet. We key the placeholder on this so the list never flashes empty
    // during that handoff.
    const activeRowPresent =
        !!activeUpload && episodes.some((ep) => ep.title === activeUpload.episodeTitle);

    // Placeholder card shown for the whole pre-row lifecycle (uploading →
    // finalising → processing) so the list stays lit exactly as long as the
    // bottom-right toast does — like FilmSpotlight's hero, which tracks
    // activeUpload.status regardless of whether the row exists yet. Once the real
    // row appears the placeholder yields to the card (which shows its own
    // Processing badge). Falls back to the legacy sessionStorage marker used by
    // the standalone create-episode flow (no provider state on that path).
    const placeholder =
        isOwner && activeUpload && !activeRowPresent
            ? {
                  title: activeUpload.episodeTitle,
                  badge:
                      activeUpload.status === 'uploading'
                          ? 'Uploading'
                          : activeUpload.status === 'creating'
                            ? 'Finalising'
                            : 'Processing',
                  detail:
                      activeUpload.status === 'uploading'
                          ? `Uploading… ${Math.round(activeUpload.progress * 100)}%`
                          : activeUpload.status === 'creating'
                            ? 'Finalising episode…'
                            : 'Processing your video…',
              }
            : isOwner && pendingUpload && !episodes.some((ep) => ep.title === pendingUpload.title)
              ? { title: pendingUpload.title, badge: 'Uploading', detail: 'Video upload in progress…' }
              : null;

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

    if (episodes.length === 0 && !placeholder) {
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
                {placeholder && (
                    <motion.div variants={item}>
                        <div className="p-5 rounded-xl bg-guillotine-bg-secondary/50 border border-guillotine-accent/20">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-guillotine-text truncate">
                                        {placeholder.title}
                                    </h3>
                                    <p className="text-sm text-guillotine-text-secondary mt-1">
                                        {placeholder.detail}
                                    </p>
                                </div>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-guillotine-accent/15 text-guillotine-accent shrink-0 flex items-center gap-1.5">
                                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-guillotine-accent animate-pulse" />
                                    {placeholder.badge}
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
                            forceProcessing={
                                !!activeUpload &&
                                activeUpload.status === 'processing' &&
                                episode.title === activeUpload.episodeTitle
                            }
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
