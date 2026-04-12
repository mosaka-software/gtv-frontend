'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Series } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesHero } from '@/components/series/SeriesHero';
import { AppDownloadBanner } from '@/components/shared/AppDownloadBanner';
import { Skeleton } from '@/components/shared/Skeleton';
import { SeriesPageProvider } from '@/components/series/SeriesPageContext';
import { WIDGET_COMPONENTS } from '@/components/series/widgets';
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

export function SeriesPageClient({ series }: SeriesPageClientProps) {
  const { userId } = useAuthContext();
  const isOwner = !!userId && userId === series.owner_id;

  const { displayEpisodes, showSkeleton, coverUrl, similarSeries, similarThumbnails, pageConfig } =
    useSeriesPage(series.id);

  // Non-hero widgets, ordered by their position in the saved layout (y → x)
  const contentWidgets = pageConfig.widgets
    .filter((w) => w.type !== 'hero')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  return (
    <AppShell heroMode>
      <SeriesPageProvider
        value={{ series, episodes: displayEpisodes, coverUrl, similarSeries, similarThumbnails }}
      >
        <div className="relative">
          <SeriesHero series={series} thumbnailUrl={coverUrl ?? undefined} />
          {isOwner && (
            <div className="absolute top-16 right-5 md:right-10 z-20">
              <Link href={`/studio/${series.id}`}>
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
                  Manage Series
                </motion.div>
              </Link>
            </div>
          )}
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
                  <div key={w.type} className={`col-span-12 ${mdSpan}`}>
                    <Widget />
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-12 max-w-xl mx-auto">
            <AppDownloadBanner />
          </div>
        </section>
      </SeriesPageProvider>
    </AppShell>
  );
}
