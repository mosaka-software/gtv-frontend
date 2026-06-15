'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { onboardingService, whitelistService } from '@guillotine/shared';
import { useAuthContext } from '@/providers/AuthProvider';
import { usernameIsDefaultKey } from '@/providers/AuthProvider';
import { useProfile } from '@/queries/useProfile';
import { useUpdateProfile } from '@/queries/useUpdateProfile';
import { useStripeStatus } from '@/queries/useStripeStatus';
import { GlassModal } from '@/components/shared/GlassModal';

type Step = 'stripe' | 'profile';

const STUDIO_DESTINATION = '/studio';

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingShell><Loading /></OnboardingShell>}>
      <OnboardingFlow />
    </Suspense>
  );
}

function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userId, isLoading: authLoading } = useAuthContext();

  // Whitelist gate — non-creators don't see this flow at all.
  const [whitelistChecked, setWhitelistChecked] = useState(false);
  const [isWhitelisted, setIsWhitelisted] = useState(false);
  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      router.replace('/sign-in');
      return;
    }
    whitelistService
      .check()
      .then((r) => {
        setIsWhitelisted(r.whitelisted);
        setWhitelistChecked(true);
        if (!r.whitelisted) {
          router.replace('/');
        }
      })
      .catch(() => {
        // Fail-safe: redirect home rather than trap the user.
        router.replace('/');
      });
  }, [authLoading, userId, router]);

  const step: Step = searchParams.get('step') === 'profile' ? 'profile' : 'stripe';
  // Memoized so child-effect deps don't churn on every render of OnboardingFlow.
  const goToStep = useCallback(
    (next: Step) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('step', next);
      params.delete('stripe_return');
      router.replace(`/onboarding?${params.toString()}`);
    },
    [router, searchParams],
  );

  if (authLoading || !whitelistChecked || !isWhitelisted) {
    return (
      <OnboardingShell>
        <Loading />
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell>
      <ProgressDots step={step} />
      {step === 'stripe' ? (
        <StripeStep
          userId={userId}
          onContinue={() => goToStep('profile')}
          onFinish={() => router.replace(STUDIO_DESTINATION)}
        />
      ) : (
        <ProfileStep
          userId={userId}
          onFinish={() => router.replace(STUDIO_DESTINATION)}
        />
      )}
    </OnboardingShell>
  );
}

function OnboardingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

function Loading() {
  return (
    <p className="text-center text-white/40 text-sm tracking-wide animate-pulse">
      Setting things up…
    </p>
  );
}

function ProgressDots({ step }: { step: Step }) {
  const idx = step === 'stripe' ? 0 : 1;
  return (
    <div className="flex items-center justify-center gap-2 mb-10">
      {[0, 1].map((i) => (
        <div
          key={i}
          className={
            'h-1.5 rounded-full transition-all duration-300 ' +
            (i === idx
              ? 'w-8 bg-guillotine-accent'
              : i < idx
              ? 'w-4 bg-guillotine-accent/50'
              : 'w-4 bg-white/15')
          }
        />
      ))}
    </div>
  );
}

// ─── Step 1: Stripe ─────────────────────────────────────────────────────────

function StripeStep({
  userId,
  onContinue,
  onFinish,
}: {
  userId: string | null;
  onContinue: () => void;
  onFinish: () => void;
}) {
  const { data: status, isLoading: statusLoading } = useStripeStatus(userId);
  const { data: profile } = useProfile();
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [exitOpen, setExitOpen] = useState(false);

  // The same URL the backend prefills onto the Stripe Account's
  // business_profile.url. Showing it here so creators recognize the value
  // they'll see in Stripe's confirmation step.
  const dorySiteUrl = useMemo(() => {
    if (!profile?.username) return null;
    if (typeof window === 'undefined') return `dory.world/@${profile.username}`;
    return `${window.location.host}/@${profile.username}`;
  }, [profile?.username]);

  const stripeReturn = useSearchParams().get('stripe_return') === '1';

  // Auto-advance to the profile step the moment Stripe onboarding is confirmed
  // complete — whether the user finished it just now (stripe_return=1) or in a
  // prior session. Single-effect form avoids duplicate router.replace calls if
  // both auto-advance conditions overlap during the same render sequence.
  useEffect(() => {
    if (statusLoading) return;
    if (status?.onboarding_complete) {
      onContinue();
    }
  }, [statusLoading, status?.onboarding_complete, onContinue]);

  const handleConnect = async () => {
    if (!userId) return;
    setConnecting(true);
    setConnectError(null);
    try {
      const origin = window.location.origin;
      const opts = {
        return_url: `${origin}/onboarding?step=stripe&stripe_return=1`,
        refresh_url: `${origin}/onboarding?step=stripe`,
      };
      const result = status?.connected
        ? await onboardingService.refreshOnboardingLink(userId, opts)
        : await onboardingService.createConnectedAccount(userId, opts);
      window.location.href = result.onboarding_url;
    } catch (err) {
      console.error('Stripe onboarding failed:', err);
      setConnectError('Stripe is temporarily unavailable. Please try again later.');
      setConnecting(false);
    }
  };

  const stripeStarted = !!status?.connected;
  const stripeDone = !!status?.onboarding_complete;
  // After a Stripe redirect we need a moment to read the latest status before
  // we know whether to auto-advance. Suppress the "not finished" copy and the
  // resume button during that window — otherwise the user briefly sees a state
  // that contradicts what they just did.
  const confirmingFromStripe = stripeReturn && (statusLoading || !status);

  return (
    <>
      <div className="space-y-6 text-center">
        <div className="space-y-3">
          <h1 className="font-[family-name:var(--font-display)] text-diamond tracking-[3px] uppercase text-xl">
            Welcome
          </h1>
          <h2 className="text-2xl font-bold text-guillotine-text leading-tight">
            Connect Stripe to get paid
          </h2>
          <p className="text-sm text-guillotine-text-secondary leading-relaxed">
            Stripe processes every payment straight to your bank — Dory takes
            nothing. If a viewer ever disputes a charge, <span className="text-guillotine-text">we handle the paperwork for you</span>, and Stripe backstops the money if anything goes wrong.
          </p>
          <div className="mx-auto max-w-sm rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left space-y-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-guillotine-text-secondary mb-2">
                Have these ready
              </p>
              <ul className="text-xs text-guillotine-text-secondary space-y-1 leading-relaxed">
                <li>· Legal name</li>
                <li>· SSN or EIN (US)</li>
                <li>· Bank account number</li>
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-guillotine-text-secondary mb-2">
                We&apos;ve pre-filled — just confirm
              </p>
              <ul className="text-xs text-guillotine-text-secondary space-y-1 leading-relaxed">
                <li>· Industry — <span className="text-guillotine-text">Music and other media</span></li>
                {dorySiteUrl && (
                  <li>· Website — <span className="text-guillotine-text break-all">{dorySiteUrl}</span></li>
                )}
                <li>· What you sell — a short description of your work</li>
              </ul>
            </div>
            <p className="text-[11px] text-guillotine-text-secondary/70 border-t border-white/5 pt-2">
              Stripe asks because they&apos;re processing real money — normal merchant onboarding, ~5 minutes.
            </p>
          </div>
        </div>

        {confirmingFromStripe && (
          <p className="text-xs text-guillotine-text-secondary leading-relaxed animate-pulse">
            Confirming your Stripe setup…
          </p>
        )}

        {stripeReturn && !confirmingFromStripe && !stripeDone && (
          <p className="text-xs text-amber-400/90 leading-relaxed">
            It looks like Stripe onboarding wasn&apos;t finished. You can resume
            below, or skip and come back to it from your profile.
          </p>
        )}

        {connectError && (
          <p className="text-sm text-red-400">{connectError}</p>
        )}

        {!confirmingFromStripe && (
          <button
            onClick={handleConnect}
            disabled={connecting || statusLoading}
            className="w-full py-3 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {connecting
              ? 'Redirecting to Stripe…'
              : stripeStarted
              ? 'Continue Stripe setup'
              : 'Connect Stripe'}
          </button>
        )}

        <button
          onClick={() => setExitOpen(true)}
          className="text-xs text-guillotine-text-secondary hover:text-guillotine-text transition-colors py-2"
        >
          Skip for now
        </button>
      </div>

      <AnimatePresence>
        {exitOpen && (
          <ExitWarningModal
            onCancel={() => setExitOpen(false)}
            onConfirm={onFinish}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Step 2: Profile (username) ─────────────────────────────────────────────

function ProfileStep({
  userId,
  onFinish,
}: {
  userId: string | null;
  onFinish: () => void;
}) {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();

  // Pre-fill with the current (possibly auto-generated) handle so the user is
  // editing, not retyping.
  const [usernameInput, setUsernameInput] = useState('');
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    if (!seeded && profile?.username) {
      setUsernameInput(profile.username);
      setSeeded(true);
    }
  }, [profile?.username, seeded]);

  const [error, setError] = useState<string | null>(null);

  const isAutoGenerated = useMemo(() => {
    if (!userId) return false;
    try {
      return localStorage.getItem(usernameIsDefaultKey(userId)) === '1';
    } catch {
      return false;
    }
  }, [userId]);

  const handleSave = async () => {
    const trimmed = usernameInput.trim();
    if (!trimmed) {
      setError('Please enter a username.');
      return;
    }
    setError(null);
    try {
      await updateProfile.mutateAsync({ username: trimmed });
      if (userId) {
        try {
          localStorage.removeItem(usernameIsDefaultKey(userId));
        } catch {
          // Best-effort.
        }
      }
      onFinish();
    } catch {
      setError("Couldn't save. Please try again.");
    }
  };

  return (
    <div className="space-y-6 text-center">
      <div className="space-y-3">
        <h1 className="font-[family-name:var(--font-display)] text-diamond tracking-[3px] uppercase text-xl">
          Almost there
        </h1>
        <h2 className="text-2xl font-bold text-guillotine-text leading-tight">
          Pick your handle
        </h2>
        <p className="text-sm text-guillotine-text-secondary leading-relaxed">
          {isAutoGenerated
            ? 'We auto-generated a handle for you. Choose something memorable — it’ll be your public URL.'
            : 'Your handle is your public URL.'}
        </p>
      </div>

      <div className="text-left space-y-2">
        <label className="block text-xs uppercase tracking-widest text-white/70">
          Username
        </label>
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 focus-within:border-white/40 transition-colors">
          <span className="text-white/40 text-sm select-none">/@</span>
          <input
            type="text"
            value={usernameInput}
            onChange={(e) => {
              setUsernameInput(e.target.value);
              setError(null);
            }}
            placeholder={profileLoading ? '' : 'yourname'}
            className="flex-1 bg-transparent text-white placeholder-white/30 focus:outline-none"
            autoFocus
          />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>

      <button
        onClick={handleSave}
        disabled={updateProfile.isPending || !usernameInput.trim()}
        className="w-full py-3 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
      >
        {updateProfile.isPending ? 'Saving…' : 'Save & continue'}
      </button>

      <button
        onClick={onFinish}
        className="text-xs text-guillotine-text-secondary hover:text-guillotine-text transition-colors py-2"
      >
        Skip — I&apos;ll do this later
      </button>
    </div>
  );
}

// ─── Exit warning modal (Stripe step only) ──────────────────────────────────

function ExitWarningModal({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <GlassModal onClose={onCancel} showCloseButton={false} className="max-w-md text-left">
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-guillotine-text tracking-tight">
            Skip Stripe setup?
          </h2>
          <p className="mt-2 text-sm text-guillotine-text-secondary leading-relaxed">
            Without a connected Stripe account, you won&apos;t be able to{' '}
            <span className="text-guillotine-text">paywall episodes</span> or{' '}
            <span className="text-guillotine-text">run crowdfunding campaigns</span>.
            You can come back and set this up anytime from your profile.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-2">
          <button
            onClick={onConfirm}
            className="w-full text-center rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-guillotine-text-secondary hover:text-guillotine-text hover:border-white/30 transition-all duration-200"
          >
            Skip anyway
          </button>
          <button
            onClick={onCancel}
            className="w-full text-center rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.08] px-5 py-2.5 text-sm font-medium text-guillotine-accent hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200"
          >
            Stay and finish setup
          </button>
        </div>
      </div>
    </GlassModal>
  );
}
