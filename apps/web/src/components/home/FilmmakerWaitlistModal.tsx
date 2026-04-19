'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { whitelistService } from '@guillotine/shared';
import { styles } from './FilmmakerWaitlistModal.styles';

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
    <motion.div
      className={styles.backdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <p className={styles.title}>Filmmaker Waitlist</p>

        {submitted ? (
          <p className={styles.successText}>
            You&apos;re on the list. We&apos;ll reach out when creator access opens up.
          </p>
        ) : (
          <>
            <p className={styles.body}>
              We&apos;re carefully onboarding creators to keep streaming quality high.
              Leave your email and we&apos;ll be in touch.
            </p>
            {error && <p className={styles.error}>{error}</p>}
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
              className={styles.input}
              autoFocus
            />
            <button
              className={styles.submitBtn}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Submitting…' : 'Join the Waitlist'}
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
