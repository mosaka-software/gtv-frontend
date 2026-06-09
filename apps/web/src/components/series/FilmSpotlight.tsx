'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Episode } from '@guillotine/shared';
import { paymentService, formatPrice, type CreateGuestCheckoutSessionPayload } from '@guillotine/shared';
import { VideoPlayerModal } from './VideoPlayerModal';
import { useSeriesPageContext } from './SeriesPageContext';
import { useAuthContext } from '@/providers/AuthProvider';
import { useVideoProcessingStatus } from '@/hooks/useVideoProcessingStatus';
import { useToast } from '@/providers/ToastProvider';
import { useVideoUploadContext } from '@/providers/VideoUploadProvider';

export function FilmSpotlight() {
  const { series, episodes, coverUrl } = useSeriesPageContext();
  const { userId } = useAuthContext();
  const { showToast } = useToast();
  const { pendingEpisode } = useVideoUploadContext();
  const isOwner = !!userId && userId === series.owner_id;

  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  // The main film is the first episode with no season tag
  const mainEpisode = episodes.find((ep) => !ep.season) ?? episodes[0] ?? null;

  // An in-flight upload (uploading → finalising → processing) for THIS film,
  // tracked by the global provider. Drives the hero CTA during the whole
  // background lifecycle so the wording matches the bottom-right toast.
  const activeUpload =
    pendingEpisode && pendingEpisode.seriesId === series.id ? pendingEpisode : null;

  // When the provider is actively tracking this upload it owns the single
  // "ready" notification (it works across pages), so suppress the hero's own
  // toast to avoid a duplicate. On a plain revisit (no active upload) the hero
  // still fires it.
  const processingStatus = useVideoProcessingStatus(
    mainEpisode?.id,
    isOwner,
    activeUpload ? undefined : () => showToast('Your video is ready to play!', 'success'),
  );
  // Only treat as "processing" once an episode actually exists — otherwise the
  // first null poll would flash a spinner during the upload phase (when there's
  // no episode yet). null = first poll hasn't returned; treat as processing so
  // we don't flash the Play button.
  const isProcessing =
    isOwner && !!mainEpisode && (processingStatus === null || processingStatus === 'processing');

  // The hero CTA shows one state at a time, in lifecycle order:
  // uploading → finalising → processing → play. `uploading`/`finalising` come
  // from the live upload; `processing` from either the upload or the status poll.
  const isUploading = activeUpload?.status === 'uploading';
  const isFinalising = activeUpload?.status === 'creating';
  const showProcessing = !isUploading && !isFinalising && (isProcessing || activeUpload?.status === 'processing');
  const uploadPct = activeUpload ? Math.round(activeUpload.progress * 100) : 0;

  const handlePlay = async () => {
    if (!mainEpisode) return;

    const isPurchasable =
      mainEpisode.released &&
      !mainEpisode.has_access &&
      !!mainEpisode.price &&
      mainEpisode.price > 0;

    if (!isOwner && isPurchasable) {
      setCheckingOut(true);
      try {
        const origin = window.location.origin;
        const cancelUrl = `${origin}/series/${series.slug}`;
        let checkout_url: string;
        if (userId) {
          ({ checkout_url } = await paymentService.createCheckoutSession({
            customer_id: userId,
            creator_id: series.owner_id,
            series_id: mainEpisode.series_id,
            content_id: mainEpisode.id,
            content_type: 'episode',
            title: mainEpisode.title,
            price: mainEpisode.price!,
            currency: mainEpisode.currency,
            success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&series_slug=${encodeURIComponent(series.slug)}&episode_id=${mainEpisode.id}`,
            cancel_url: cancelUrl,
          }));
        } else {
          const guestId = `guest_${crypto.randomUUID()}`;
          sessionStorage.setItem('gtv_guest_checkout_id', guestId);
          const guestPayload: CreateGuestCheckoutSessionPayload = {
            guest_id: guestId,
            creator_id: series.owner_id,
            series_id: mainEpisode.series_id,
            content_id: mainEpisode.id,
            content_type: 'episode',
            title: mainEpisode.title,
            price: mainEpisode.price!,
            currency: mainEpisode.currency,
            success_url: `${origin}/series/${series.slug}?purchase_success=1&guest=1&episode_id=${mainEpisode.id}&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: cancelUrl,
          };
          ({ checkout_url } = await paymentService.createGuestCheckoutSession(guestPayload));
        }
        window.location.href = checkout_url;
      } catch {
        setCheckingOut(false);
      }
      return;
    }

    if (mainEpisode.released || isOwner) {
      setActiveEpisode(mainEpisode);
    }
  };

  const isPurchasable =
    mainEpisode?.released &&
    !mainEpisode.has_access &&
    !!mainEpisode?.price &&
    mainEpisode.price > 0;

  const playLabel = (() => {
    if (checkingOut) return 'Loading…';
    if (!mainEpisode) return null;
    if (isPurchasable && !isOwner)
      return `Buy · ${formatPrice(mainEpisode.price!, mainEpisode.currency)}`;
    return 'Play';
  })();

  return (
    <>
      <section className="relative h-[65vh] md:h-[78vh] flex items-end overflow-hidden">
        {/* Background */}
        {coverUrl ? (
          <div
            className="absolute inset-0 bg-cover bg-center scale-[1.02]"
            style={{ backgroundImage: `url(${coverUrl})` }}
          />
        ) : (
          <div className="absolute inset-0 bg-guillotine-surface" />
        )}

        {/* Cinematic vignette — heavy bottom, lighter sides */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

        {/* Content */}
        <motion.div
          className="relative z-10 max-w-[1400px] mx-auto px-5 md:px-10 pb-14 md:pb-20 w-full"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        >
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-4 max-w-3xl leading-tight">
            {series.title}
          </h1>

          {series.description && (
            <p className="text-guillotine-text-secondary text-base md:text-lg max-w-lg line-clamp-3 mb-8">
              {series.description}
            </p>
          )}

          {isUploading || isFinalising || showProcessing ? (
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-white/10 text-white/60 font-semibold text-base cursor-not-allowed select-none">
                <svg className="animate-spin w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {isUploading ? `Uploading… ${uploadPct}%` : isFinalising ? 'Finalising…' : 'Processing…'}
              </div>
              <p className="text-guillotine-text-secondary text-sm">We&apos;ll notify you when it&apos;s ready</p>
            </div>
          ) : playLabel !== null ? (
            <button
              onClick={handlePlay}
              disabled={checkingOut || (!mainEpisode?.released && !isOwner)}
              className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-white text-black font-semibold text-base hover:bg-white/90 active:scale-[0.97] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0 translate-x-0.5">
                <path d="M8 5v14l11-7z" />
              </svg>
              {playLabel}
            </button>
          ) : (
            <p className="text-guillotine-text-secondary text-sm">Film coming soon</p>
          )}
        </motion.div>
      </section>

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
