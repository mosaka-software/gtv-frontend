'use client';

import { useRouter } from 'next/navigation';
import { GlassModal } from '@/components/shared/GlassModal';

interface SignupNudgeModalProps {
  onClose: () => void;
}

export function SignupNudgeModal({ onClose }: SignupNudgeModalProps) {
  const router = useRouter();

  function handleSignUp() {
    onClose();
    router.push('/sign-up');
  }

  return (
    <GlassModal onClose={onClose} showCloseButton={false}>
      <p className="font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-3">
        Guillotine
      </p>
      <p className="text-white/60 text-sm leading-relaxed mb-6">
        Create a free account to save your watchlist, pick up where you left off, and access anything you&apos;ve purchased — on any device.
      </p>

      <div className="flex flex-col gap-2">
        <button
          className="w-full py-2.5 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 cursor-pointer"
          onClick={handleSignUp}
        >
          Create Account
        </button>
        <button
          className="w-full py-2 text-white/35 text-xs tracking-wide hover:text-white/55 transition-colors cursor-pointer"
          onClick={onClose}
        >
          Maybe later
        </button>
      </div>
    </GlassModal>
  );
}
