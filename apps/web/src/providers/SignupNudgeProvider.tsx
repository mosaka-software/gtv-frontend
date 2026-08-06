'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { getFeatureFlag } from '@guillotine/shared';
import { useAuthContext } from './AuthProvider';
import { SignupNudgeModal } from '@/components/home/SignupNudgeModal';

const SESSION_KEY = 'gtv_nudge_dismissed';
const DELAY_MS = 8_000;
const SUPPRESSED_PATHS = ['/sign-in', '/sign-up'];

// Suppress the signup nudge on auth pages and the whole public funding flow
// (intake / confirm / unsubscribe) — those are for logged-out filmmakers arriving
// from an email or a shared link; a signup modal there is just friction.
function isNudgeSuppressed(pathname: string) {
    return SUPPRESSED_PATHS.includes(pathname) || pathname.startsWith('/funding');
}

export function SignupNudgeProvider({ children }: { children: React.ReactNode }) {
  const { userId, isLoading } = useAuthContext();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [flagEnabled, setFlagEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFeatureFlag('signup_nudge_enabled').then(enabled => {
      if (!cancelled) setFlagEnabled(enabled);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    // Don't fire while auth is still resolving, flag is still loading, flag is off,
    // user is logged in, or already dismissed
    if (isLoading || flagEnabled === null) return;
    if (!flagEnabled) return;
    if (userId) return;
    if (isNudgeSuppressed(pathname)) return;
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const timer = setTimeout(() => {
      if (!sessionStorage.getItem(SESSION_KEY)) {
        setOpen(true);
      }
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, [isLoading, userId, pathname, flagEnabled]);

  // Close if user navigates to a suppressed path while modal is open
  useEffect(() => {
    if (isNudgeSuppressed(pathname)) setOpen(false);
  }, [pathname]);

  function handleClose() {
    setOpen(false);
    sessionStorage.setItem(SESSION_KEY, '1');
  }

  return (
    <>
      {children}
      <AnimatePresence>
        {open && <SignupNudgeModal onClose={handleClose} />}
      </AnimatePresence>
    </>
  );
}
