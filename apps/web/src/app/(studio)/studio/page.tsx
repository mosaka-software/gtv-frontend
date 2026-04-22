'use client';

import { AppShell } from '@/components/layout/AppShell';
import Link from 'next/link';

import { SeriesCard } from '@/components/home/SeriesCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { styles } from './StudioPage.styles';
import { useStudioPage } from './useStudioPage';

export default function StudioPage() {
  const { filteredSeries, mySeries, statusFilter, setStatusFilter, thumbnails, loading } = useStudioPage();

  function statusBadge(status: string) {
    if (status === 'active') return { label: 'Active', cls: styles.badgeActive };
    if (status === 'draft') return { label: 'Draft', cls: styles.badgeDraft };
    return { label: 'Hidden', cls: styles.badgeHidden };
  }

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
          <div className={styles.manageHeader}>
            <p className={styles.sectionLabel}>Manage Existing Projects</p>
            {mySeries.length > 0 && (
              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="not_active">Hidden</option>
              </select>
            )}
          </div>
          <div className={styles.manageCard}>
            {loading ? (
              <div className={styles.skeletonRow}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="w-[160px] md:w-[200px] aspect-[2/3] rounded-xl shrink-0" />
                ))}
              </div>
            ) : filteredSeries.length === 0 ? (
              <p className={styles.emptyText}>
                {mySeries.length === 0 ? 'No projects yet.' : 'No projects match this filter.'}
              </p>
            ) : (
              <div className={styles.manageGrid}>
                {filteredSeries.map((series) => {
                  const badge = statusBadge(series.status);
                  return (
                    <div key={series.id} className={styles.manageItemWrap}>
                      <SeriesCard series={series} variant="poster" thumbnailUrl={thumbnails[String(series.id)]} />
                      <span className={`${styles.badge} ${badge.cls}`}>{badge.label}</span>
                      <Link
                        href={`/studio/${series.id}`}
                        className={styles.editBtn}
                        title="Manage series"
                      >
                        <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9.5 1.5l2 2L4 11H2v-2L9.5 1.5z" />
                        </svg>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </AppShell>
  );
}
