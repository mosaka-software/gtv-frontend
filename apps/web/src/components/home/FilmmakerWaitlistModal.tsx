'use client';

import { useState } from 'react';
import { whitelistService } from '@guillotine/shared';
import { GlassModal } from '@/components/shared/GlassModal';

interface FilmmakerWaitlistModalProps {
  onClose: () => void;
}

export function FilmmakerWaitlistModal({ onClose }: FilmmakerWaitlistModalProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Please enter a valid email.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await whitelistService.joinWaitlist(trimmed);
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassModal onClose={onClose}>
      <p className="font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-3">
        Filmmaker Waitlist
      </p>

      {submitted ? (
        <p className="text-guillotine-text text-sm leading-relaxed">
          You&apos;re on the list. We&apos;ll reach out when creator access opens up.
        </p>
      ) : (
        <>
          <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-6">
            We&apos;re carefully onboarding creators to keep streaming quality high.
            Leave your email and we&apos;ll be in touch.
          </p>
          {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors mb-3"
            autoFocus
          />
          <button
            className="w-full py-2.5 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Submitting…' : 'Join the Waitlist'}
          </button>
        </>
      )}
    </GlassModal>
  );
}
