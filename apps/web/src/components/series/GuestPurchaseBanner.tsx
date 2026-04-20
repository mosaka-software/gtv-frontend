'use client';

import { useRouter } from 'next/navigation';
import { GlassModal } from '@/components/shared/GlassModal';

interface GuestPurchaseBannerProps {
  seriesSlug: string;
  episodeId: string | null;
  onDismiss: () => void;
}

export function GuestPurchaseBanner({ seriesSlug, episodeId, onDismiss }: GuestPurchaseBannerProps) {
  const router = useRouter();

  const signInPath = episodeId
    ? `/sign-in?redirect=${encodeURIComponent(`/series/${seriesSlug}/episode/${episodeId}`)}`
    : `/sign-in?redirect=${encodeURIComponent(`/series/${seriesSlug}`)}`;

  return (
    <GlassModal onClose={onDismiss}>
      <p className="font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-3">
        Purchase Confirmed
      </p>

      <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-6">
        The episode is yours. We&apos;ve created a Guillotine account for you —
        check your email to set a password, then sign in to watch. Or sign in
        right now if you already have an account with that email.
      </p>

      <div className="flex flex-col gap-2.5">
        <button
          className="w-full py-2.5 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 cursor-pointer"
          onClick={() => router.push(signInPath)}
        >
          Sign in &amp; watch now
        </button>
        <button
          className="w-full py-2 text-sm text-guillotine-text-secondary hover:text-guillotine-text transition-colors cursor-pointer"
          onClick={onDismiss}
        >
          I&apos;ll set my password later
        </button>
      </div>
    </GlassModal>
  );
}
