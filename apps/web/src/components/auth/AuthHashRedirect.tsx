'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Supabase redirects auth errors (expired OTP, access_denied, etc.) to the
 * Site URL with the error in the hash fragment, ignoring redirect_to.
 * This component runs on every page and forwards those hashes to /accept-invite
 * so the user sees a proper "Link Expired" screen instead of the home page.
 */
export function AuthHashRedirect() {
    const router = useRouter();

    useEffect(() => {
        const hash = window.location.hash;
        if (!hash) return;

        const params = new URLSearchParams(hash.slice(1));
        const error = params.get('error');
        const type = params.get('type');

        // Only redirect if we're not already on accept-invite
        if (window.location.pathname === '/accept-invite') return;

        if (error) {
            // Auth error (expired invite, access denied, etc.) — show the accept-invite error UI
            router.replace(`/accept-invite${hash}`);
        } else if (type === 'invite' || type === 'recovery') {
            // Valid token but landed on wrong page (e.g. redirect_to misconfigured)
            router.replace(`/accept-invite${hash}`);
        }
    }, [router]);

    return null;
}
