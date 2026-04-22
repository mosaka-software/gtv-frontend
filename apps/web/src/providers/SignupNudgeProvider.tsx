'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useAuthContext } from './AuthProvider';
import { SignupNudgeModal } from '@/components/home/SignupNudgeModal';

const SESSION_KEY = 'gtv_nudge_dismissed';
const DELAY_MS = 8_000;
const SUPPRESSED_PATHS = ['/sign-in', '/sign-up'];

export function SignupNudgeProvider({ children }: { children: React.ReactNode }) {
  const { userId, isLoading } = useAuthContext();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Don't fire while auth is still resolving, or if user is logged in, or already dismissed
    if (isLoading || userId) return;
    if (SUPPRESSED_PATHS.includes(pathname)) return;
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const timer = setTimeout(() => {
      // Re-check in case user signed in during the delay
      if (!sessionStorage.getItem(SESSION_KEY)) {
        setOpen(true);
      }
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, [isLoading, userId, pathname]);

  // Close if user navigates to a suppressed path while modal is open
  useEffect(() => {
    if (SUPPRESSED_PATHS.includes(pathname)) setOpen(false);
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
