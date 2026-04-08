'use client';

import { useState } from 'react';
import { paymentService, formatPrice } from '@guillotine/shared';
import type { CreateCheckoutSessionPayload } from '@guillotine/shared';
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

    if (!episode.price || episode.price <= 0) return null;

    const handleCheckout = async () => {
        if (!userId) {
            window.location.href = '/sign-in';
            return;
        }

        setIsLoading(true);
        try {
            const origin = window.location.origin;
            const payload: CreateCheckoutSessionPayload = {
                customer_id: userId,
                creator_id: creatorId,
                series_id: episode.series_id,
                content_id: episode.id,
                content_type: 'episode',
                title: episode.title,
                price: episode.price!,
                currency: episode.currency,
                success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${origin}/series/${seriesSlug}`,
            };
            const { checkout_url } = await paymentService.createCheckoutSession(payload);
            window.location.href = checkout_url;
        } catch (error) {
            console.error('Checkout failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Button onClick={handleCheckout} disabled={isLoading}>
            {isLoading ? 'Processing...' : `Buy — ${formatPrice(episode.price, episode.currency)}`}
        </Button>
    );
}
