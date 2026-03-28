'use client';

import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesCard } from '@/components/home/SeriesCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { useProfilePage } from './useProfilePage';
import { styles } from './ProfilePage.styles';

export default function ProfilePage() {
  const { userId, profile, mySeries, stripeStatus, loading } = useProfilePage();

  if (loading) {
    return (
      <AppShell>
        <div className={styles.container}>
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-40 rounded-xl mb-10" />
          <Skeleton className="h-40 rounded-xl mb-10" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className={styles.container}>
        <h1 className={styles.title}>Profile</h1>

        {/* My Content */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>My Content</h2>
          {mySeries.length > 0 ? (
            <div className={styles.seriesGrid}>
              {mySeries.map((series) => (
                <Link key={series.id} href={`/series/${series.id}`}>
                  <SeriesCard series={series} variant="poster" />
                </Link>
              ))}
            </div>
          ) : (
            <div className={styles.card}>
              <p className={styles.emptyText}>You haven&apos;t created any series yet.</p>
            </div>
          )}
        </div>

        {/* Account */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Account</h2>
          <div className={styles.card}>
            <div className={styles.row}>
              <span className={styles.label}>User ID</span>
              <span className={styles.value}>{userId}</span>
            </div>
            {profile && (
              <div className={styles.row}>
                <span className={styles.label}>Username</span>
                <span className={styles.value}>{profile.username}</span>
              </div>
            )}
          </div>
        </div>

        {/* Stripe Payouts */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Stripe Payouts</h2>
          <div className={styles.card}>
            {stripeStatus ? (
              <>
                <div className={styles.row}>
                  <span className={styles.label}>Connected</span>
                  <span className={`${styles.badge} ${stripeStatus.connected ? styles.badgeGreen : styles.badgeGray}`}>
                    {stripeStatus.connected ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className={styles.row}>
                  <span className={styles.label}>Onboarding</span>
                  <span className={`${styles.badge} ${stripeStatus.onboarding_complete ? styles.badgeGreen : styles.badgeYellow}`}>
                    {stripeStatus.onboarding_complete ? 'Complete' : 'Incomplete'}
                  </span>
                </div>
                <div className={styles.row}>
                  <span className={styles.label}>Charges Enabled</span>
                  <span className={`${styles.badge} ${stripeStatus.charges_enabled ? styles.badgeGreen : styles.badgeGray}`}>
                    {stripeStatus.charges_enabled ? 'Yes' : 'No'}
                  </span>
                </div>
              </>
            ) : (
              <p className={styles.emptyText}>
                No Stripe account connected.{' '}
                <Link href="/studio" className={styles.link}>
                  Set up payouts in Studio
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
