'use client';

import { AppShell } from '@/components/layout/AppShell';
import Link from 'next/link';

import { SeriesCard } from '@/components/home/SeriesCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { styles } from './StudioPage.styles';
import { useStudioPage } from './useStudioPage';

export default function StudioPage() {
  const { mySeries, thumbnails, loading } = useStudioPage();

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
          <p className={styles.sectionLabel}>Manage Existing Projects</p>
          <div className={styles.manageCard}>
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
                  <div key={series.id} className="relative group/card shrink-0">
                    <SeriesCard series={series} variant="poster" thumbnailUrl={thumbnails[String(series.id)]} />
                    <Link
                      href={`/studio/${series.id}`}
                      className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white opacity-0 group-hover/card:opacity-100 transition-opacity duration-200 hover:bg-black/80"
                      title="Manage series"
                    >
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9.5 1.5l2 2L4 11H2v-2L9.5 1.5z" />
                      </svg>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </AppShell>
  );
}
