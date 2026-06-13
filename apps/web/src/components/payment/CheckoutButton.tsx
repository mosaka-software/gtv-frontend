'use client';

import { useState } from 'react';
import { paymentService, formatPrice, analyticsService } from '@guillotine/shared';
import type { CreateCheckoutSessionPayload, CreateGuestCheckoutSessionPayload } from '@guillotine/shared';
import { Button } from '@/components/shared/Button';
import { useAuthContext } from '@/providers/AuthProvider';

interface CheckoutButtonProps {
    episode: {
        id: number;
        series_id: number;
        title: string;
        price: number | null;
        currency: string;
    };
    creatorId: string;
    seriesSlug: string;
}

export function CheckoutButton({ episode, creatorId, seriesSlug }: CheckoutButtonProps) {
    const { userId } = useAuthContext();
    const [isLoading, setIsLoading] = useState(false);
    const [stripeNotConnected, setStripeNotConnected] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    if (!episode.price || episode.price <= 0) return null;

    const handleCheckout = async () => {
        setIsLoading(true);
        setStripeNotConnected(false);
        setErrorMessage(null);
        analyticsService.track(
            'checkout_started',
            {
                episode_id: episode.id,
                series_id: episode.series_id,
                creator_id: creatorId,
                price: episode.price,
                currency: episode.currency,
                is_guest: !userId,
            },
            userId,
        );
        try {
            const origin = window.location.origin;
            const cancelUrl = `${origin}/series/${seriesSlug}`;

            let checkout_url: string;

            if (userId) {
                const payload: CreateCheckoutSessionPayload = {
                    customer_id: userId,
                    creator_id: creatorId,
                    series_id: episode.series_id,
                    content_id: episode.id,
                    content_type: 'episode',
                    title: episode.title,
                    price: episode.price!,
                    currency: episode.currency,
                    // Pass series_slug + episode_id so the success page can route
                    // the "Back to episode" button directly. router.back() doesn't
                    // work here — after the full-page Stripe redirect, the previous
                    // history entry is the Stripe Checkout URL.
                    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&series_slug=${encodeURIComponent(seriesSlug)}&episode_id=${episode.id}`,
                    cancel_url: cancelUrl,
                };
                ({ checkout_url } = await paymentService.createCheckoutSession(payload));
            } else {
                const guestId = `guest_${crypto.randomUUID()}`;
                sessionStorage.setItem('gtv_guest_checkout_id', guestId);
                const payload: CreateGuestCheckoutSessionPayload = {
                    guest_id: guestId,
                    creator_id: creatorId,
                    series_id: episode.series_id,
                    content_id: episode.id,
                    content_type: 'episode',
                    title: episode.title,
                    price: episode.price!,
                    currency: episode.currency,
                    // Land guests back on the series page with a success banner instead
                    // of the standalone checkout/success page.
                    success_url: `${origin}/series/${seriesSlug}?purchase_success=1&guest=1&episode_id=${episode.id}&session_id={CHECKOUT_SESSION_ID}`,
                    cancel_url: cancelUrl,
                };
                ({ checkout_url } = await paymentService.createGuestCheckoutSession(payload));
            }

            analyticsService.track(
                'checkout_redirected',
                {
                    episode_id: episode.id,
                    series_id: episode.series_id,
                    is_guest: !userId,
                },
                userId,
            );
            window.location.href = checkout_url;
        } catch (error) {
            console.error('Checkout failed:', error);
            const message = error instanceof Error ? error.message : String(error);
            analyticsService.trackError('checkout_failed', message, {
                endpoint: userId
                    ? 'paymentService.createCheckoutSession'
                    : 'paymentService.createGuestCheckoutSession',
                userId,
                stack: error instanceof Error ? error.stack : undefined,
            });
            if (message.includes('Creator has not connected Stripe')) {
                setStripeNotConnected(true);
            } else {
                setErrorMessage('Something went wrong. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (stripeNotConnected) {
        return (
            <p className="text-sm text-guillotine-text-secondary">
                Purchases are not available for this series yet.
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <Button onClick={handleCheckout} disabled={isLoading}>
                {isLoading ? 'Processing...' : `Buy — ${formatPrice(episode.price, episode.currency)}`}
            </Button>
            {errorMessage && (
                <p className="text-sm text-red-400">{errorMessage}</p>
            )}
        </div>
    );
}
