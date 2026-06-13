'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { paymentService, formatPrice, type CreateGuestCheckoutSessionPayload } from '@guillotine/shared';
import { VideoPlayerModal } from '../VideoPlayerModal';
import { useSeriesPageContext } from '../SeriesPageContext';
import { useAuthContext } from '@/providers/AuthProvider';

interface VideoSectionWidgetProps {
  label: string;
  season: string;
}

export function VideoSectionWidget({ label, season }: VideoSectionWidgetProps) {
  const { series, episodes } = useSeriesPageContext();
  const { userId } = useAuthContext();
  const isOwner = !!userId && userId === series.owner_id;

  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [checkingOutId, setCheckingOutId] = useState<number | null>(null);

  const sectionEpisodes = useMemo(
    () => episodes.filter((ep) => ep.season === season),
    [episodes, season],
  );

  if (sectionEpisodes.length === 0) return null;

  const handleClick = async (episode: Episode) => {
    const isPurchasable =
      episode.released && !episode.has_access && !!episode.price && episode.price > 0;

    if (!isOwner && isPurchasable) {
      setCheckingOutId(episode.id);
      try {
        const origin = window.location.origin;
        const cancelUrl = `${origin}/series/${series.slug}`;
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
            success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&series_slug=${encodeURIComponent(series.slug)}&episode_id=${episode.id}`,
            cancel_url: cancelUrl,
          }));
        } else {
          const guestId = `guest_${crypto.randomUUID()}`;
          sessionStorage.setItem('gtv_guest_checkout_id', guestId);
          const guestPayload: CreateGuestCheckoutSessionPayload = {
            guest_id: guestId,
            creator_id: series.owner_id,
            series_id: episode.series_id,
            content_id: episode.id,
            content_type: 'episode',
            title: episode.title,
            price: episode.price!,
            currency: episode.currency,
            success_url: `${origin}/series/${series.slug}?purchase_success=1&guest=1&episode_id=${episode.id}&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: cancelUrl,
          };
          ({ checkout_url } = await paymentService.createGuestCheckoutSession(guestPayload));
        }
        window.location.href = checkout_url;
      } catch {
        setCheckingOutId(null);
      }
      return;
    }

    if (episode.released || isOwner) {
      setActiveEpisode(episode);
    }
  };

  return (
    <>
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary mb-5">
          {label}
        </p>
        <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {sectionEpisodes.map((ep) => {
            const isPurchasable =
              ep.released && !ep.has_access && !!ep.price && ep.price > 0;
            const isCheckingOut = checkingOutId === ep.id;

            return (
              <motion.button
                key={ep.id}
                className="shrink-0 w-52 md:w-60 snap-start rounded-xl overflow-hidden border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] transition-colors text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.02, y: -2 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                onClick={() => handleClick(ep)}
                disabled={isCheckingOut || (!ep.released && !isOwner)}
              >
                {/* Thumbnail */}
                <div className="w-full aspect-video bg-white/5 flex items-center justify-center relative overflow-hidden">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-10 h-10 text-white/20"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  {(ep.released || isOwner) && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/40">
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 translate-x-0.5">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-3 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-guillotine-text line-clamp-2 flex-1">
                    {ep.title}
                  </p>
                  {isPurchasable && !isOwner && (
                    <span className="text-[10px] shrink-0 px-1.5 py-0.5 rounded bg-guillotine-accent/15 text-guillotine-accent font-medium">
                      {isCheckingOut ? '…' : formatPrice(ep.price!, ep.currency)}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {activeEpisode && (
        <VideoPlayerModal
          episode={activeEpisode}
          series={series}
          seriesSlug={series.slug}
          onClose={() => setActiveEpisode(null)}
        />
      )}
    </>
  );
}
