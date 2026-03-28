'use client';

import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesCard } from '@/components/home/SeriesCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { useStudioPage } from './useStudioPage';
import { styles } from './StudioPage.styles';

export default function StudioPage() {
  const { mySeries, loading } = useStudioPage();

  return (
    <AppShell>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={styles.title}>Studio</h1>
              <p className={styles.subtitle}>Manage your series</p>
            </div>
            <Link
              href="/create/episode"
              className="rounded-lg bg-guillotine-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
            >
              Upload Episode
            </Link>
          </div>
        </div>

        {loading ? (
          <div className={styles.grid}>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
            ))}
          </div>
        ) : (
          <div className={styles.grid}>
            <Link href="/create/series">
              <div className={styles.newSeriesCard}>
                <span className={styles.newSeriesIcon}>+</span>
                <span className={styles.newSeriesLabel}>New Series</span>
              </div>
            </Link>

            {mySeries.map((series) => (
              <Link key={series.id} href={`/series/${series.id}`}>
                <SeriesCard series={series} variant="poster" />
              </Link>
            ))}

            {mySeries.length === 0 && (
              <p className={styles.emptyText}>
                You haven&apos;t created any series yet.
              </p>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
