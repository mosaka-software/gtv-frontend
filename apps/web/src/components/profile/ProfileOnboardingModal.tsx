'use client';

import { GlassModal } from '@/components/shared/GlassModal';
import Link from 'next/link';

interface ProfileOnboardingModalProps {
  onClose: () => void;
}

export function ProfileOnboardingModal({ onClose }: ProfileOnboardingModalProps) {
  return (
    <GlassModal onClose={onClose} showCloseButton={false} className="max-w-md text-left">
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-guillotine-text tracking-tight">
            Complete your profile
          </h2>
          <p className="mt-2 text-sm text-guillotine-text-secondary leading-relaxed">
            Adding a username, bio, and links helps us more broadly distribute your work — and gives your audience a place to discover everything you&apos;ve made.
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <Link
            href="/profile"
            onClick={onClose}
            className="w-full text-center rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.08] px-5 py-2.5 text-sm font-medium text-guillotine-accent hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200"
          >
            Set up my profile
          </Link>
          <button
            onClick={onClose}
            className="w-full text-center rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-guillotine-text-secondary hover:text-guillotine-text hover:border-white/20 transition-all duration-200"
          >
            Maybe later
          </button>
        </div>
      </div>
    </GlassModal>
  );
}
