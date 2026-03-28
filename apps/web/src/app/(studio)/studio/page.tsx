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
          <h1 className={styles.title}>Studio</h1>
          <p className={styles.subtitle}>Manage your series</p>
        </div>

        {loading ? (
          <div className={styles.grid}>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
            ))}
          </div>
        ) : (
          <div className={styles.grid}>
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
