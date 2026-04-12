'use client';

import { SeriesCard } from '@/components/home/SeriesCard';
import { AppShell } from '@/components/layout/AppShell';
import { StripeSetupCard } from '@/components/payment/StripeSetupCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { styles } from './ProfilePage.styles';
import { useProfilePage } from './useProfilePage';

export default function ProfilePage() {
  const { userId, profile, mySeries, thumbnails, stripeStatus, loading } = useProfilePage();

  if (loading) {
    return (
      <AppShell>
        <div className="aperture-bg">
          <div className={styles.container}>
            <Skeleton className="h-8 w-48 mb-8" />
            <Skeleton className="h-40 rounded-xl mb-10" />
            <Skeleton className="h-40 rounded-xl mb-10" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="aperture-bg">
        <div className={styles.container}>
          <h1 className={styles.title}>Profile</h1>

          {/* My Content */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>My Work</h2>
            {mySeries.length > 0 ? (
              <div className={styles.seriesGrid}>
                {mySeries.map((series) => (
                  <SeriesCard key={series.id} series={series} variant="poster" thumbnailUrl={thumbnails[String(series.id)]} />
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
            {stripeStatus && stripeStatus.onboarding_complete ? (
              <div className={styles.card}>
                <div className={styles.row}>
                  <span className={styles.label}>Connected</span>
                  <span className={`${styles.badge} ${stripeStatus.connected ? styles.badgeGreen : styles.badgeGray}`}>
                    {stripeStatus.connected ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className={styles.row}>
                  <span className={styles.label}>Onboarding</span>
                  <span className={`${styles.badge} ${styles.badgeGreen}`}>
                    Complete
                  </span>
                </div>
                <div className={styles.row}>
                  <span className={styles.label}>Charges Enabled</span>
                  <span className={`${styles.badge} ${stripeStatus.charges_enabled ? styles.badgeGreen : styles.badgeGray}`}>
                    {stripeStatus.charges_enabled ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            ) : (
              <StripeSetupCard
                connected={stripeStatus?.connected ?? false}
                onboardingComplete={stripeStatus?.onboarding_complete ?? false}
                chargesEnabled={stripeStatus?.charges_enabled ?? false}
                userId={userId}
              />
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
