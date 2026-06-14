'use client';

import { useAuthContext } from '@/providers/AuthProvider';
import type { CreateCheckoutSessionPayload } from '@guillotine/shared';
import { paymentService, processingFeeSurchargeCents } from '@guillotine/shared';
import { useRef, useState } from 'react';
import { useSeriesPageContext } from '../SeriesPageContext';

type Step = 'idle' | 'amount';

export function ContributeWidget() {
  const { series } = useSeriesPageContext();
  const { userId } = useAuthContext();

  const [step, setStep] = useState<Step>('idle');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [stripeNotConnected, setStripeNotConnected] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const parsedAmount = parseFloat(amount);
  const isValidAmount = !isNaN(parsedAmount) && parsedAmount >= 1;

  // Live fee breakdown shown beneath the input — keeps the patron from being
  // surprised by the surcharge on Stripe Checkout. Math mirrors the backend's
  // _processing_fee_surcharge_cents (same shared util).
  const priceCents = isValidAmount ? Math.round(parsedAmount * 100) : 0;
  const surchargeCents = isValidAmount ? processingFeeSurchargeCents(priceCents) : 0;
  const totalDollars = ((priceCents + surchargeCents) / 100).toFixed(2);
  const creatorDollars = (priceCents / 100).toFixed(2);
  const surchargeDollars = (surchargeCents / 100).toFixed(2);

  const handleOpenInput = () => {
    if (!userId) {
      window.location.href = '/sign-in';
      return;
    }
    setStep('amount');
    setAmount('');
    setErrorMessage(null);
    setStripeNotConnected(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleContribute = async () => {
    if (!userId || !isValidAmount) return;

    setIsLoading(true);
    setErrorMessage(null);
    setStripeNotConnected(false);

    try {
      const origin = window.location.origin;
      const payload: CreateCheckoutSessionPayload = {
        customer_id: userId,
        creator_id: series.owner_id,
        series_id: series.id,
        content_id: series.id,
        content_type: 'contribution',
        title: `Support ${series.title}`,
        price: Math.round(parsedAmount * 100),
        currency: 'usd',
        // series_slug lets the success page route the "Back to series" button
        // directly. router.back() goes to Stripe, not where we want.
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&series_slug=${encodeURIComponent(series.slug)}`,
        cancel_url: `${origin}/series/${series.slug}`,
      };
      const { checkout_url } = await paymentService.createCheckoutSession(payload);
      window.location.href = checkout_url;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('Creator has not connected Stripe')) {
        setStripeNotConnected(true);
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
      setIsLoading(false);
    }
  };


  if (stripeNotConnected) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5">
        <p className="text-sm text-guillotine-text-secondary">
          Contributions are not available for this series yet.
        </p>
      </div>
    );
  }

  const disclosureCopy = (
    <p className="text-xs text-guillotine-text-secondary leading-relaxed">
      Contribute to this creator. The funds will be used at their discretion.{' '}
      <span className="text-guillotine-text">Filmmakers get 100% of your contribution.</span>{' '}
      Dory takes nothing, and we handle any refunds or disputes for the filmmaker.
    </p>
  );

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5">
      {step === 'idle' ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="shrink-0 w-10 h-10 rounded-full bg-guillotine-accent/15 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-guillotine-accent"
              >
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-guillotine-text">Support {series.title}</h3>
            </div>
            <button
              className="shrink-0 px-4 py-2 rounded-full text-sm font-semibold border border-guillotine-accent/40 bg-guillotine-accent/[0.08] text-guillotine-accent hover:bg-guillotine-accent/15 hover:border-guillotine-accent/60 transition-all duration-200"
              onClick={handleOpenInput}
            >
              Contribute
            </button>
          </div>
          {disclosureCopy}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-guillotine-text">Support {series.title}</h3>
          {disclosureCopy}
          <div className="flex items-center gap-2 max-w-sm">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-guillotine-text-secondary text-sm">$</span>
              <input
                ref={inputRef}
                type="text"
                inputMode="decimal"
                placeholder="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isValidAmount) handleContribute();
                  if (e.key === 'Escape') setStep('idle');
                }}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-7 pr-3 py-2 text-sm text-guillotine-text placeholder-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent/50"
              />
            </div>
            <button
              className="shrink-0 px-4 py-2 rounded-lg text-sm font-semibold bg-guillotine-accent text-black hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              disabled={!isValidAmount || isLoading}
              onClick={handleContribute}
            >
              {isLoading ? 'Processing…' : 'Proceed'}
            </button>
            <button
              className="px-3 py-2 rounded-lg text-sm text-guillotine-text-secondary hover:text-guillotine-text transition-colors"
              onClick={() => setStep('idle')}
              disabled={isLoading}
            >
              Cancel
            </button>
          </div>
          {isValidAmount && (
            <p className="text-xs text-guillotine-text-secondary leading-relaxed">
              You&apos;ll be charged{' '}
              <span className="text-guillotine-text font-medium">${totalDollars}</span>{' '}
              — ${creatorDollars} goes to the creator, ${surchargeDollars} covers card processing.
            </p>
          )}
          {errorMessage && (
            <p className="text-xs text-red-400">{errorMessage}</p>
          )}
        </div>
      )}
    </div>
  );
}
