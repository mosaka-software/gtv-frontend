'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useRouter } from 'next/navigation';
import type { Series, PublicProfile, PublicSeriesItem } from '@guillotine/shared';
import { analyticsService } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesHero } from '@/components/series/SeriesHero';
import { FilmSpotlight } from '@/components/series/FilmSpotlight';
import { VideoSectionWidget } from '@/components/series/widgets/VideoSectionWidget';
import { Skeleton } from '@/components/shared/Skeleton';
import { SeriesPageProvider } from '@/components/series/SeriesPageContext';
import { WIDGET_COMPONENTS } from '@/components/series/widgets';
import { GuestPurchaseBanner } from '@/components/series/GuestPurchaseBanner';
import { useAuthContext } from '@/providers/AuthProvider';
import { useSeriesPage } from './useSeriesPage';

interface SeriesPageClientProps {
  series: Series;
}

/**
 * Tailwind col-span classes for each grid column width (1–12).
 * Defined as a lookup so Tailwind statically detects them all.
 */
const MD_COL_SPAN: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  6: 'md:col-span-6',
  7: 'md:col-span-7',
  8: 'md:col-span-8',
  9: 'md:col-span-9',
  10: 'md:col-span-10',
  11: 'md:col-span-11',
  12: 'md:col-span-12',
};

// Separated so useSearchParams is inside a Suspense boundary
function PurchaseBannerGate({ series }: { series: Series }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const isGuestPurchaseSuccess =
    searchParams.get('purchase_success') === '1' && searchParams.get('guest') === '1';
  const purchasedEpisodeId = searchParams.get('episode_id');

  const [showBanner, setShowBanner] = useState(isGuestPurchaseSuccess);

  useEffect(() => {
    if (!isGuestPurchaseSuccess) return;
    // Guest buyers land here instead of /checkout/success — fire the
    // bottom-of-funnel events from this path too so the funnel doesn't appear
    // to have a hole for guest checkouts.
    const sessionId = searchParams.get('session_id');
    analyticsService.track('payment_completed', {
      session_id: sessionId,
      is_guest: true,
      series_id: series.id,
      episode_id: purchasedEpisodeId,
    });
    analyticsService.track('subscription_start', {
      session_id: sessionId,
      is_guest: true,
    });
    try { sessionStorage.removeItem('gtv_guest_checkout_id'); } catch { /* no-op */ }
    const clean = new URL(window.location.href);
    clean.searchParams.delete('purchase_success');
    clean.searchParams.delete('guest');
    clean.searchParams.delete('episode_id');
    clean.searchParams.delete('session_id');
    router.replace(clean.pathname + (clean.search || ''), { scroll: false });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {showBanner && (
        <GuestPurchaseBanner
          seriesSlug={series.slug}
          episodeId={purchasedEpisodeId}
          onDismiss={() => setShowBanner(false)}
        />
      )}
    </AnimatePresence>
  );
}

function MoreFromCreator({ creator, currentId }: { creator: PublicProfile; currentId: number }) {
  const otherWork = creator.series.filter((s: PublicSeriesItem) => s.id !== currentId);
  if (otherWork.length === 0) return null;

  return (
    <div className="mt-4 mb-10 max-w-[1400px] mx-auto px-5 md:px-10">
      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm uppercase tracking-[0.2em] text-guillotine-text font-semibold">
            More from @{creator.username}
          </p>
          <Link
            href={`/@${creator.username}`}
            className="text-xs text-guillotine-accent hover:text-guillotine-accent-hover transition-colors"
          >
            See full profile →
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {otherWork.map((s: PublicSeriesItem) => (
            <Link key={s.id} href={`/series/${s.slug ?? ''}`} className="block snap-start shrink-0 w-[140px] md:w-[160px]">
              <motion.div
                className="relative w-full aspect-[2/3] rounded-xl overflow-hidden cursor-pointer group"
                whileHover={{ scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {s.cover_url ? (
                  <img src={s.cover_url} alt={s.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-white/5 to-white/0 flex items-end p-3">
                    <span className="text-xs font-medium text-guillotine-text line-clamp-2">{s.title}</span>
                  </div>
                )}
              </motion.div>
              <p className="mt-1.5 text-xs text-guillotine-text-secondary truncate">{s.title}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

const manageButton = (seriesId: number, label: string) => (
  <div className="absolute top-16 right-5 md:right-10 z-20">
    <Link href={`/studio/${seriesId}`}>
      <motion.div
        className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-medium text-white/70 hover:text-white hover:border-white/30 transition-colors cursor-pointer select-none"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 shrink-0">
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        {label}
      </motion.div>
    </Link>
  </div>
);

export function SeriesPageClient({ series }: SeriesPageClientProps) {
  const { userId } = useAuthContext();
  const isOwner = !!userId && userId === series.owner_id;

  const { displayEpisodes, showSkeleton, coverUrl, similarSeries, similarThumbnails, pageConfig, template, pendingUpload, creatorProfile } =
    useSeriesPage(series.id, series.title, series.owner_id);

  const contextValue = {
    series,
    episodes: displayEpisodes,
    coverUrl,
    similarSeries,
    similarThumbnails,
    pendingUpload: isOwner ? (pendingUpload ?? null) : null,
    template,
  };

  // ── Film layout ──────────────────────────────────────────────────────────
  if (template === 'film') {
    const videoSections = pageConfig.widgets
      .filter((w) => w.type === 'video_section')
      .sort((a, b) => a.y - b.y);

    return (
      <AppShell heroMode>
        <Suspense>
          <PurchaseBannerGate series={series} />
        </Suspense>
        <SeriesPageProvider value={contextValue}>
          <div className="relative">
            <FilmSpotlight />
            {isOwner && manageButton(series.id, 'Manage Film')}
          </div>

          {showSkeleton ? (
            <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-10 space-y-8">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-40 rounded-xl" />
              ))}
            </div>
          ) : (
            videoSections.map((w) => (
              <VideoSectionWidget
                key={w.id}
                label={w.config?.label ?? 'More'}
                season={w.config?.season ?? ''}
              />
            ))
          )}
          {creatorProfile && !isOwner && (
            <MoreFromCreator creator={creatorProfile} currentId={series.id} />
          )}
        </SeriesPageProvider>
      </AppShell>
    );
  }

  // ── Series / podcast / custom layout ────────────────────────────────────
  const contentWidgets = pageConfig.widgets
    .filter((w) => w.type !== 'hero')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  return (
    <AppShell heroMode>
      <Suspense>
        <PurchaseBannerGate series={series} />
      </Suspense>
      <SeriesPageProvider value={contextValue}>
        <div className="relative">
          <SeriesHero series={series} thumbnailUrl={coverUrl ?? undefined} />
          {isOwner && manageButton(series.id, 'Manage Series')}
        </div>

        <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-10 pb-16">
          {showSkeleton ? (
            <div className="grid grid-cols-12 gap-4 md:gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="col-span-12 md:col-span-6 h-24 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-4 md:gap-6">
              {contentWidgets.map((w) => {
                const Widget = WIDGET_COMPONENTS[w.type];
                if (!Widget) return null;
                const mdSpan = MD_COL_SPAN[w.w] ?? 'md:col-span-6';
                return (
                  <div key={w.id} className={`col-span-12 ${mdSpan}`}>
                    <Widget />
                  </div>
                );
              })}
            </div>
          )}
        </section>
        {creatorProfile && !isOwner && (
          <MoreFromCreator creator={creatorProfile} currentId={series.id} />
        )}
      </SeriesPageProvider>
    </AppShell>
  );
}
