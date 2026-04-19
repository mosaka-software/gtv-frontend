'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Soft backdrop — light enough that the series page is clearly visible behind */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
        onClick={onDismiss}
      />

      <motion.div
        className="relative z-10 bg-guillotine-bg-secondary/95 backdrop-blur-xl rounded-2xl p-7 max-w-sm w-full shadow-2xl border border-white/10"
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {/* Dismiss X */}
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 text-guillotine-text-secondary hover:text-guillotine-text transition-colors"
          aria-label="Dismiss"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Checkmark */}
        <div className="w-11 h-11 rounded-full bg-guillotine-accent/15 flex items-center justify-center mb-5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-guillotine-accent">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-guillotine-text mb-2">
          Purchase confirmed.
        </h2>
        <p className="text-sm text-guillotine-text-secondary leading-relaxed mb-6">
          The episode is yours. We&apos;ve created a Guillotine account for you —
          check your email to set a password, then sign in to watch. Or sign in
          right now if you already have an account with that email.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            className="w-full py-2.5 rounded-lg bg-guillotine-accent text-black text-sm font-semibold hover:opacity-90 transition-opacity"
            onClick={() => router.push(signInPath)}
          >
            Sign in &amp; watch now
          </button>
          <button
            className="w-full py-2 text-sm text-guillotine-text-secondary hover:text-guillotine-text transition-colors"
            onClick={onDismiss}
          >
            I&apos;ll set my password later
          </button>
        </div>
      </motion.div>
    </div>
  );
}
