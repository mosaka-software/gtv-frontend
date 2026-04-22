'use client';

import { Suspense, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SeriesCard } from '@/components/home/SeriesCard';
import { AppShell } from '@/components/layout/AppShell';
import { FilmmakerWaitlistModal } from '@/components/home/FilmmakerWaitlistModal';
import { StripeSetupCard } from '@/components/payment/StripeSetupCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { useRouter } from 'next/navigation';
import { useUpdateProfile } from '@/queries/useUpdateProfile';
import { styles } from './ProfilePage.styles';
import { useProfilePage } from './useProfilePage';

function ProfilePageContent() {
  const { userId, profile, mySeries, filteredSeries, statusFilter, setStatusFilter, thumbnails, stripeStatus, verifyingStripe, isWhitelisted, loading } = useProfilePage();
  const updateProfile = useUpdateProfile();
  const router = useRouter();
  const [usernameInput, setUsernameInput] = useState('');
  const [usernameError, setUsernameError] = useState('');

  function statusBadge(status: string) {
    if (status === 'active') return { label: 'Active', cls: styles.statusActive };
    if (status === 'draft') return { label: 'Draft', cls: styles.statusDraft };
    return { label: 'Hidden', cls: styles.statusHidden };
  }
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const handleCreateClick = async () => {
    if (isWhitelisted) {
      router.push('/studio');
    } else {
      setWaitlistOpen(true);
    }
  };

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
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>My Work</h2>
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
            {mySeries.length > 0 ? (
              filteredSeries.length > 0 ? (
                <div className={styles.seriesGrid}>
                  {filteredSeries.map((series) => {
                    const badge = statusBadge(series.status);
                    return (
                      <div key={series.id} className={styles.cardWrap}>
                        <SeriesCard series={series} variant="poster" thumbnailUrl={thumbnails[String(series.id)]} />
                        <span className={`${styles.statusBadge} ${badge.cls}`}>{badge.label}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.card}>
                  <p className={styles.emptyText}>No projects match this filter.</p>
                </div>
              )
            ) : (
              <div className={styles.card}>
                <p className={styles.emptyText}>Nothing here yet.</p>
                <button
                  onClick={handleCreateClick}
                  className="mt-3 inline-flex items-center rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.08] px-5 py-2 text-sm font-medium text-guillotine-accent hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200"
                >
                  Create your first project →
                </button>
              </div>
            )}
          </div>

          {/* Account */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Account</h2>
            <div className={styles.card}>
              <div className={styles.row}>
                <span className={styles.label}>Username</span>
                {profile?.username ? (
                  <span className={styles.value}>{profile.username}</span>
                ) : (
                  <form
                    className="flex items-center gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const trimmed = usernameInput.trim();
                      if (!trimmed) {
                        setUsernameError('Please enter a username.');
                        return;
                      }
                      setUsernameError('');
                      try {
                        await updateProfile.mutateAsync({ username: trimmed });
                        setUsernameInput('');
                      } catch {
                        setUsernameError('Failed to save. Please try again.');
                      }
                    }}
                  >
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={usernameInput}
                          onChange={(e) => setUsernameInput(e.target.value)}
                          placeholder="Add a username"
                          className="text-sm bg-white/8 border border-white/15 rounded-lg px-3 py-1.5 text-guillotine-text placeholder:text-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent w-44"
                        />
                        <button
                          type="submit"
                          disabled={updateProfile.isPending}
                          className="text-xs px-3 py-1.5 rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.08] text-guillotine-accent font-medium hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200 disabled:opacity-50"
                        >
                          {updateProfile.isPending ? 'Saving…' : 'Save'}
                        </button>
                      </div>
                      {usernameError && (
                        <span className="text-xs text-red-400">{usernameError}</span>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Stripe Payouts — whitelisted filmmakers only */}
          {isWhitelisted && <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Stripe Payouts</h2>
            {verifyingStripe ? (
              <div className={styles.card}>
                <div className="flex items-center gap-3 text-guillotine-text-secondary">
                  <svg className="animate-spin w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span className="text-sm">Verifying your Stripe connection…</span>
                </div>
              </div>
            ) : stripeStatus && stripeStatus.onboarding_complete ? (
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
                onWaitlistClick={() => setWaitlistOpen(true)}
              />
            )}
          </div>}
        </div>
      </div>

      <AnimatePresence>
        {waitlistOpen && (
          <FilmmakerWaitlistModal onClose={() => setWaitlistOpen(false)} />
        )}
      </AnimatePresence>
    </AppShell>
  );
}

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfilePageContent />
    </Suspense>
  );
}
