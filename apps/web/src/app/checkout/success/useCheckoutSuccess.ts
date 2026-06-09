import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { analyticsService } from '@guillotine/shared';

export function useCheckoutSuccess() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const isGuest = searchParams.get('guest') === '1';
    // Optional — set by the originating button. router.back() doesn't work
    // here because the previous history entry is the Stripe Checkout URL, so
    // we route forward to a constructed destination instead.
    const seriesSlug = searchParams.get('series_slug');
    const episodeIdParam = searchParams.get('episode_id');

    // Only show the guest banner if this was actually a guest checkout
    // (the flag is in the URL, not sessionStorage, so it survives the Stripe redirect)
    const [showGuestBanner] = useState(isGuest);

    useEffect(() => {
        if (!sessionId) {
            router.push('/');
            return;
        }
        // subscription_start is the legacy event; payment_completed is the new
        // funnel name. Fire both so existing dashboards keep working and the
        // new funnel view sees a bottom-of-funnel event.
        analyticsService.track('subscription_start', { session_id: sessionId, is_guest: isGuest });
        analyticsService.track('payment_completed', { session_id: sessionId, is_guest: isGuest });
        // Clean up the guest checkout ID from sessionStorage — purchase is done
        if (isGuest) {
            sessionStorage.removeItem('gtv_guest_checkout_id');
        }
    }, [sessionId, isGuest, router]);

    // Construct the return destination from the URL params. Episode purchases
    // pass both series_slug and episode_id; contributions pass only series_slug.
    // Fallback to home if neither is present.
    let returnHref = '/';
    let returnLabel = 'Back home';
    if (seriesSlug && episodeIdParam) {
        returnHref = `/series/${seriesSlug}/episode/${episodeIdParam}`;
        returnLabel = 'Back to episode';
    } else if (seriesSlug) {
        returnHref = `/series/${seriesSlug}`;
        returnLabel = 'Back to series';
    }

    return { router, showGuestBanner, returnHref, returnLabel };
}
