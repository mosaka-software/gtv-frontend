import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { analyticsService } from '@guillotine/shared';

export function useCheckoutSuccess() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const isGuest = searchParams.get('guest') === '1';

    // Only show the guest banner if this was actually a guest checkout
    // (the flag is in the URL, not sessionStorage, so it survives the Stripe redirect)
    const [showGuestBanner] = useState(isGuest);

    useEffect(() => {
        if (!sessionId) {
            router.push('/');
            return;
        }
        // Track the completed purchase
        analyticsService.track('subscription_start', { session_id: sessionId });
        // Clean up the guest checkout ID from sessionStorage — purchase is done
        if (isGuest) {
            sessionStorage.removeItem('gtv_guest_checkout_id');
        }
    }, [sessionId, isGuest, router]);

    return { router, showGuestBanner };
}
