'use client';

import { Suspense, useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SeriesCard } from '@/components/home/SeriesCard';
import { AppShell } from '@/components/layout/AppShell';
import { FilmmakerWaitlistModal } from '@/components/home/FilmmakerWaitlistModal';
import { StripeSetupCard } from '@/components/payment/StripeSetupCard';
import { Skeleton } from '@/components/shared/Skeleton';
import { ProfileOnboardingModal } from '@/components/profile/ProfileOnboardingModal';
import { useRouter } from 'next/navigation';
import { useUpdateProfile } from '@/queries/useUpdateProfile';
import { usernameIsDefaultKey } from '@/providers/AuthProvider';
import { styles } from './ProfilePage.styles';
import { useProfilePage } from './useProfilePage';
import type { SocialLinks } from '@guillotine/shared';
import Link from 'next/link';

const SOCIAL_PLATFORMS: { key: keyof SocialLinks; label: string; placeholder: string }[] = [
  { key: 'instagram', label: 'Instagram',   placeholder: 'https://instagram.com/you' },
  { key: 'twitter',   label: 'X / Twitter', placeholder: 'https://x.com/you' },
  { key: 'vimeo',     label: 'Vimeo',       placeholder: 'https://vimeo.com/you' },
  { key: 'youtube',   label: 'YouTube',     placeholder: 'https://youtube.com/@you' },
  { key: 'imdb',      label: 'IMDB',        placeholder: 'https://imdb.com/name/nm...' },
  { key: 'substack',  label: 'Substack',    placeholder: 'https://you.substack.com' },
  { key: 'website',   label: 'Website',     placeholder: 'https://yoursite.com' },
];

function ProfilePageContent() {
  const { userId, profile, mySeries, filteredSeries, statusFilter, setStatusFilter, thumbnails, stripeStatus, verifyingStripe, isWhitelisted, loading } = useProfilePage();
  const updateProfile = useUpdateProfile();
  const router = useRouter();

  // Username editing
  const [usernameInput, setUsernameInput] = useState('');
  const [usernameError, setUsernameError] = useState('');
  // Whether the current username was auto-generated at signup. Drives the
  // "pick a real handle" prompt below and unlocks the inline edit form even
  // when a username is already set.
  const [isUsernameDefault, setIsUsernameDefault] = useState(false);
  useEffect(() => {
    if (!userId) return;
    setIsUsernameDefault(localStorage.getItem(usernameIsDefaultKey(userId)) === '1');
  }, [userId]);
  // Pre-fill the input with the current handle so the user is editing, not
  // retyping. Only seed once — otherwise we'd clobber their in-progress edits.
  useEffect(() => {
    if (isUsernameDefault && profile?.username && !usernameInput) {
      setUsernameInput(profile.username);
    }
  }, [isUsernameDefault, profile?.username, usernameInput]);

  // Bio editing
  const [bioInput, setBioInput] = useState('');
  const [bioSaved, setBioSaved] = useState(false);

  // Social links editing
  const [socialInputs, setSocialInputs] = useState<SocialLinks>({});
  const [socialSaved, setSocialSaved] = useState(false);

  // Sync inputs with loaded profile data
  useEffect(() => {
    if (profile?.bio) setBioInput(profile.bio);
    if (profile?.social_links) setSocialInputs(profile.social_links as SocialLinks);
  }, [profile?.bio, profile?.social_links]);

  // Onboarding nudge: skip first visit, show on 2nd+ if has work and the
  // username is either missing or still the auto-generated default.
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  useEffect(() => {
    if (loading || !userId) return;
    const VISITED_KEY = 'gtv_profile_visited';
    const DISMISSED_KEY = 'gtv_profile_onboarding_dismissed';
    if (!localStorage.getItem(VISITED_KEY)) {
      localStorage.setItem(VISITED_KEY, '1');
      return;
    }
    if (localStorage.getItem(DISMISSED_KEY)) return;
    const usernameNeedsAttention = !profile?.username || isUsernameDefault;
    if (usernameNeedsAttention && mySeries.some((s) => s.status === 'active')) {
      setOnboardingOpen(true);
    }
  }, [loading, userId, profile?.username, isUsernameDefault, mySeries]);

  const handleOnboardingClose = () => {
    setOnboardingOpen(false);
    localStorage.setItem('gtv_profile_onboarding_dismissed', '1');
  };

  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const handleCreateClick = async () => {
    if (isWhitelisted) {
      router.push('/studio');
    } else {
      setWaitlistOpen(true);
    }
  };

  function statusBadge(status: string) {
    if (status === 'active') return { label: 'Active', cls: styles.statusActive };
    if (status === 'draft') return { label: 'Draft', cls: styles.statusDraft };
    return { label: 'Hidden', cls: styles.statusHidden };
  }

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

          {/* My Work */}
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
              {isUsernameDefault && (
                <div className="mb-4 px-3.5 py-3 rounded-lg bg-guillotine-accent/[0.08] border border-guillotine-accent/30">
                  <p className="text-sm text-guillotine-text">
                    <span className="font-semibold">Your username was auto-generated.</span>{' '}
                    <span className="text-guillotine-text-secondary">
                      Pick something memorable — it&apos;ll be your public handle (e.g. <span className="text-guillotine-text">/@yourname</span>).
                    </span>
                  </p>
                </div>
              )}
              <div className={styles.row}>
                <span className={styles.label}>Username</span>
                {profile?.username && !isUsernameDefault ? (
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
                        // Dismiss the onboarding nudge once they set a username
                        localStorage.setItem('gtv_profile_onboarding_dismissed', '1');
                        setOnboardingOpen(false);
                        // Clear the auto-generated flag — they've picked their own.
                        if (userId) {
                          localStorage.removeItem(usernameIsDefaultKey(userId));
                          setIsUsernameDefault(false);
                        }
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

          {/* Public Profile */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Public Profile</h2>
              {profile?.username && (
                <Link
                  href={`/@${profile.username}`}
                  className={styles.link}
                  target="_blank"
                >
                  View /@{profile.username} →
                </Link>
              )}
            </div>
            {!profile?.username && (
              <p className="text-xs text-guillotine-text-secondary mb-4">
                Set a username above to unlock your public profile page.
              </p>
            )}
            <div className={styles.card}>
              {/* Bio */}
              <div className="py-3 border-b border-white/8">
                <label className="block text-sm text-guillotine-text-secondary mb-2">Bio</label>
                <textarea
                  value={bioInput}
                  onChange={(e) => { setBioInput(e.target.value); setBioSaved(false); }}
                  placeholder="A short bio visible on your public profile…"
                  rows={3}
                  className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-guillotine-text placeholder:text-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent resize-none"
                />
              </div>

              {/* Social links */}
              <div className="py-3">
                <p className="text-sm text-guillotine-text-secondary mb-3">Links</p>
                <div className="space-y-2">
                  {SOCIAL_PLATFORMS.map(({ key, label, placeholder }) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-xs text-guillotine-text-secondary w-24 shrink-0">{label}</span>
                      <input
                        type="url"
                        value={(socialInputs[key] as string) ?? ''}
                        onChange={(e) => {
                          setSocialInputs((prev) => ({ ...prev, [key]: e.target.value }));
                          setSocialSaved(false);
                        }}
                        placeholder={placeholder}
                        className="flex-1 text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-guillotine-text placeholder:text-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Save public profile */}
              <div className="pt-3 flex justify-end">
                <button
                  onClick={async () => {
                    const cleaned = Object.fromEntries(
                      Object.entries(socialInputs).filter(([, v]) => !!v)
                    ) as SocialLinks;
                    await updateProfile.mutateAsync({
                      bio: bioInput.trim() || undefined,
                      social_links: cleaned,
                    });
                    setBioSaved(true);
                    setSocialSaved(true);
                  }}
                  disabled={updateProfile.isPending}
                  className="text-xs px-4 py-1.5 rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.08] text-guillotine-accent font-medium hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200 disabled:opacity-50"
                >
                  {updateProfile.isPending ? 'Saving…' : (bioSaved && socialSaved) ? 'Saved ✓' : 'Save'}
                </button>
              </div>
            </div>
          </div>

          {/* Stripe Payouts — whitelisted filmmakers only */}
          {isWhitelisted && (
            <div className={styles.section}>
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
                    <span className={`${styles.badge} ${styles.badgeGreen}`}>Complete</span>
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
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {onboardingOpen && (
          <ProfileOnboardingModal onClose={handleOnboardingClose} />
        )}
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
