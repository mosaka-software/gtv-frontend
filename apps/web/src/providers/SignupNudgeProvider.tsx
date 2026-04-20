'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAuthContext } from './AuthProvider';
import { SignupNudgeModal } from '@/components/home/SignupNudgeModal';

const SESSION_KEY = 'gtv_nudge_dismissed';
const DELAY_MS = 15_000;

export function SignupNudgeProvider({ children }: { children: React.ReactNode }) {
  const { userId, isLoading } = useAuthContext();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Don't fire while auth is still resolving, or if user is logged in, or already dismissed
    if (isLoading || userId) return;
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const timer = setTimeout(() => {
      // Re-check in case user signed in during the delay
      if (!sessionStorage.getItem(SESSION_KEY)) {
        setOpen(true);
      }
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, [isLoading, userId]);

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
