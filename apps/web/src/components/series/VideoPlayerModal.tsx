'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import type { Episode, Series } from '@guillotine/shared';
import { ReleaseType, episodeService, formatPrice, parseReleaseKwargs, formatScheduledDate } from '@guillotine/shared';
import { useHlsPlayer } from '@/hooks/useVideoPlayer';
import { CheckoutButton } from '@/components/payment/CheckoutButton';
import { FundraiseProgress } from '@/components/payment/FundraiseProgress';
import { useAuthContext } from '@/providers/AuthProvider';

interface VideoPlayerModalProps {
  episode: Episode;
  series: Series;
  seriesSlug: string;
  onClose: () => void;
}

function ModalVideoPlayer({
  src,
  onAuthError,
}: {
  src: string | null;
  onAuthError?: () => Promise<string | null>;
}) {
  const videoRef = useHlsPlayer(src, { onAuthError });
  return (
    <video
      ref={videoRef}
      controls
      autoPlay
      className="w-full h-full"
      playsInline
    />
  );
}

export function VideoPlayerModal({ episode, series, seriesSlug, onClose }: VideoPlayerModalProps) {
  const { userId } = useAuthContext();
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState(false);
  const isOwner = !!userId && userId === series.owner_id;
  const isFree = !episode.price || episode.price === 0;
  // Owners can always watch; free released episodes are open to all; paid requires purchase
  const canPlay = isOwner || (episode.released && (isFree || !!episode.has_access));
  const releaseKwargs = parseReleaseKwargs(episode.release_kwargs);

  useEffect(() => {
    if (canPlay && (userId || isFree)) {
      setUrlLoading(true);
      setUrlError(false);
      episodeService
        .getEpisodePlaybackUri(episode.id)
        .then((res) => setPlaybackUrl(res.url))
        .catch(() => setUrlError(true))
        .finally(() => setUrlLoading(false));
    }
  }, [canPlay, userId, episode.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Prevent background scroll — preserves scroll position on iOS
  useEffect(() => {
    const scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.top = `-${scrollY}px`;
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.top = '';
      window.scrollTo(0, scrollY);
    };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 bg-black flex flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        {/* Close button — top-left so it doesn't collide with browser-native player
            controls (PiP, AirPlay, volume) which anchor to the top-right of the video. */}
        <button
          onClick={onClose}
          aria-label="Close player"
          className="absolute z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
          style={{
            top: 'calc(1.25rem + env(safe-area-inset-top))',
            left: 'calc(1.25rem + env(safe-area-inset-left))',
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Video area */}
        <div className="flex-1 flex items-center justify-center overflow-hidden">
          {canPlay ? (
            <div className="w-full h-full flex items-center justify-center">
              {urlLoading && (
                <div className="flex flex-col items-center gap-3 text-white/50">
                  <svg className="animate-spin w-8 h-8" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span className="text-sm">Loading video…</span>
                </div>
              )}
              {urlError && (
                <p className="text-white/50 text-sm">Unable to load video. Please try again later.</p>
              )}
              {playbackUrl && (
                <ModalVideoPlayer
                  src={playbackUrl}
                  onAuthError={() =>
                    episodeService
                      .getEpisodePlaybackUri(episode.id)
                      .then((res) => res.url)
                      .catch(() => null)
                  }
                />
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6 px-6 text-center max-w-md">
              {/* Locked / not released states */}
              {!episode.released && episode.release_type === ReleaseType.DATE && (
                <div className="space-y-2">
                  <p className="text-white/40 text-sm uppercase tracking-widest">Coming</p>
                  <p className="text-white text-xl font-semibold">
                    {releaseKwargs.scheduled_release_ts
                      ? formatScheduledDate(releaseKwargs.scheduled_release_ts)
                      : 'Scheduled'}
                  </p>
                </div>
              )}

              {!episode.released && episode.release_type === ReleaseType.FUNDRAISE && (
                <div className="w-full">
                  <FundraiseProgress episode={episode} />
                </div>
              )}

              {!episode.released && episode.release_type === ReleaseType.UNRELEASED && (
                <p className="text-white/50 text-lg">This episode isn&apos;t available yet.</p>
              )}

              {episode.released && !isFree && !episode.has_access && (
                <div className="space-y-4">
                  {!userId ? (
                    <>
                      <p className="text-white/70">Sign in to purchase and watch this episode.</p>
                      <Link
                        href="/sign-in"
                        className="inline-block px-6 py-2.5 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-colors"
                      >
                        Sign in
                      </Link>
                    </>
                  ) : (
                    <>
                      <p className="text-white/70">
                        {episode.price != null && episode.price > 0
                          ? `Purchase for ${formatPrice(episode.price, episode.currency)} to watch.`
                          : 'Purchase to watch.'}
                      </p>
                      <CheckoutButton
                        episode={episode}
                        creatorId={series.owner_id}
                        seriesSlug={seriesSlug}
                      />
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom info bar — pb accounts for home indicator on notched devices */}
        <div
          className="px-6 pt-3 flex items-end justify-between gap-4"
          style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
        >
          <div className="min-w-0">
            {episode.season && (
              <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
                Season {episode.season}
              </p>
            )}
            <p className="text-white font-semibold text-base leading-tight truncate">
              {episode.title}
            </p>
            <p className="text-white/50 text-sm mt-0.5">{series.title}</p>
          </div>

          {/* Info button — disabled until destination is decided */}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
