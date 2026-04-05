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
      <div className="aperture-bg">
      <div className={styles.container}>
        <h1 className={styles.title}>Studio</h1>

        {/* Create New */}
        <div className={styles.createSection}>
          <p className={styles.sectionLabel}>Create New</p>
          <div className={styles.createGrid}>
            <Link href="/create/series">
              <div className={styles.createCard}>
                <div className={styles.createIconWrap}>
                  <span className={styles.createIcon}>+</span>
                </div>
                <span className={styles.createLabel}>New Series</span>
              </div>
            </Link>
            <Link href="/create/film">
              <div className={styles.createCard}>
                <div className={styles.createIconWrap}>
                  <span className={styles.createIcon}>+</span>
                </div>
                <span className={styles.createLabel}>New Film</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Manage */}
        <div className={styles.manageSection}>
          <p className={styles.sectionLabel}>Manage</p>
          {loading ? (
            <div className={styles.skeletonRow}>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="w-[160px] md:w-[200px] aspect-[2/3] rounded-xl shrink-0" />
              ))}
            </div>
          ) : mySeries.length === 0 ? (
            <p className={styles.emptyText}>No projects yet.</p>
          ) : (
            <div className={styles.manageGrid}>
              {mySeries.map((series) => (
                <SeriesCard key={series.id} series={series} variant="poster" />
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </AppShell>
  );
}
