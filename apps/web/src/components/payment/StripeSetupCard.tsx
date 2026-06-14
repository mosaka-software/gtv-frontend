'use client';

import { useState, useCallback } from 'react';
import { onboardingService } from '@guillotine/shared';
import { PaymentCardsIcon } from '@/icons';

const styles = {
  card: 'rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 p-6 flex items-center justify-between gap-6',
  content: 'flex-1 space-y-3',
  label: 'text-sm font-semibold text-guillotine-accent tracking-wide',
  title: 'text-2xl md:text-3xl font-bold text-guillotine-text leading-tight',
  progress: 'flex items-center gap-3 mt-3',
  bar: 'h-2 w-32 rounded-full bg-white/10 overflow-hidden',
  barFill: 'h-full rounded-full bg-guillotine-accent transition-all duration-500',
  steps: 'text-sm text-guillotine-text-secondary font-medium',
  icon: 'shrink-0 w-20 h-20 md:w-24 md:h-24',
  button: 'mt-4 inline-flex items-center rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.08] px-5 py-2.5 text-sm font-medium text-guillotine-accent hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200',
} as const;

interface StripeSetupCardProps {
  connected: boolean;
  onboardingComplete: boolean;
  chargesEnabled: boolean;
  userId: string | null;
  onWaitlistClick?: () => void;
}

export function StripeSetupCard({
  connected,
  onboardingComplete,
  chargesEnabled,
  userId,
  onWaitlistClick,
}: StripeSetupCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepsCompleted =
    (connected ? 1 : 0) + (onboardingComplete ? 1 : 0) + (chargesEnabled ? 1 : 0);
  const totalSteps = 3;
  const progressPercent = (stepsCompleted / totalSteps) * 100;

  const handleContinue = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const origin = window.location.origin;
      const redirectOptions = {
        return_url: `${origin}/profile?stripe_return=1`,
        refresh_url: `${origin}/profile?stripe_return=1`,
      };
      let result;
      if (connected) {
        result = await onboardingService.refreshOnboardingLink(userId, redirectOptions);
      } else {
        result = await onboardingService.createConnectedAccount(userId, redirectOptions);
      }
      window.location.href = result.onboarding_url;
    } catch (err) {
      console.error('Failed to start Stripe onboarding:', err);
      setError('Stripe onboarding is temporarily unavailable. Please try again later.');
      setLoading(false);
    }
  }, [userId, connected]);

  return (
    <div className="space-y-3">
      <div className={styles.card}>
        <div className={styles.content}>
          <p className={styles.label}>For filmmakers</p>
          <h3 className={styles.title}>Enable Stripe Payouts</h3>
          <p className="text-sm text-guillotine-text-secondary leading-relaxed">
            Only needed if you&apos;re publishing work on Dory. Stripe processes the money straight to your bank — Dory takes nothing. If a viewer ever disputes a charge, <span className="text-guillotine-text">we handle the paperwork for you</span>.
          </p>
          <div className={styles.progress}>
            <div className={styles.bar}>
              <div
                className={styles.barFill}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className={styles.steps}>
              {stepsCompleted}/{totalSteps}
            </span>
          </div>
          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}
          <button
            className={styles.button}
            onClick={handleContinue}
            disabled={loading}
          >
            {loading ? 'Loading...' : connected ? 'Continue Setup' : 'Get Started'}
          </button>
        </div>
        <PaymentCardsIcon className={styles.icon} />
      </div>
      <p className="text-xs text-guillotine-text-secondary px-1">
        Just here to watch?{' '}
        <span className="text-guillotine-text-secondary">You don&apos;t need this.</span>
        {' '}Want to publish your work?{' '}
        <button
          className="text-guillotine-accent hover:underline transition-colors cursor-pointer"
          onClick={onWaitlistClick}
        >
          Join the filmmaker waitlist →
        </button>
      </p>
    </div>
  );
}
