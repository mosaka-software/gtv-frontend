'use client';

import { useState, useCallback } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesCard } from '@/components/home/SeriesCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { onboardingService } from '@guillotine/shared';
import { useProfilePage } from './useProfilePage';
import { styles } from './ProfilePage.styles';

function StripeSetupCard({
  connected,
  onboardingComplete,
  chargesEnabled,
  userId,
}: {
  connected: boolean;
  onboardingComplete: boolean;
  chargesEnabled: boolean;
  userId: string | null;
}) {
  const [loading, setLoading] = useState(false);

  const stepsCompleted =
    (connected ? 1 : 0) + (onboardingComplete ? 1 : 0) + (chargesEnabled ? 1 : 0);
  const totalSteps = 3;
  const progressPercent = (stepsCompleted / totalSteps) * 100;

  const handleContinue = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      let result;
      if (connected) {
        result = await onboardingService.refreshOnboardingLink(userId);
      } else {
        result = await onboardingService.createConnectedAccount(userId);
      }
      window.location.href = result.onboarding_url;
    } catch (err) {
      console.error('Failed to start Stripe onboarding:', err);
      setLoading(false);
    }
  }, [userId, connected]);

  return (
    <div className={styles.setupCard}>
      <div className={styles.setupCardContent}>
        <p className={styles.setupCardLabel}>Unlock monetization</p>
        <h3 className={styles.setupCardTitle}>Enable Stripe Payouts</h3>
        <div className={styles.setupCardProgress}>
          <div className={styles.setupCardBar}>
            <div
              className={styles.setupCardBarFill}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className={styles.setupCardSteps}>
            {stepsCompleted}/{totalSteps}
          </span>
        </div>
        <button
          className={styles.setupCardButton}
          onClick={handleContinue}
          disabled={loading}
        >
          {loading ? 'Loading...' : connected ? 'Continue Setup' : 'Get Started'}
        </button>
      </div>
      {/* Card icon inspired by the reference design */}
      <div className={styles.setupCardIcon}>
        <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="28" width="56" height="40" rx="6" fill="#9BA690" opacity="0.2" />
          <rect x="24" y="20" width="56" height="40" rx="6" fill="#9BA690" opacity="0.4" />
          <rect x="32" y="12" width="56" height="40" rx="6" fill="#9BA690" />
          <circle cx="72" cy="24" r="10" fill="#8A9580" />
          <path d="M68 24h8M72 20v8" stroke="#000" strokeWidth="2" strokeLinecap="round" />
          <rect x="40" y="36" width="16" height="2" rx="1" fill="#000" opacity="0.4" />
          <rect x="40" y="42" width="24" height="2" rx="1" fill="#000" opacity="0.25" />
        </svg>
      </div>
    </div>
  );
}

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
                <SeriesCard key={series.id} series={series} variant="poster" />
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
    </AppShell>
  );
}
