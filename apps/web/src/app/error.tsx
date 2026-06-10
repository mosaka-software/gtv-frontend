'use client';

/**
 * Global Next.js error boundary. Next renders this for any uncaught error in
 * a page/component below the root layout. Without it the user sees a generic
 * "Application error" and you lose all signal about what burned.
 *
 * We do two things here:
 *   1. Send the error to the backend via analyticsService.trackError so it
 *      shows up under /analytics/dashboard/system → recent_errors.
 *   2. Render a minimal fallback with a "try again" button that calls Next's
 *      reset() to retry the boundary.
 *
 * `error.tsx` runs in a client component — it has no access to the request
 * context, but it does have access to window/sessionStorage if needed.
 */

import { useEffect } from 'react';
import Link from 'next/link';
import { analyticsService } from '@guillotine/shared';

interface ErrorBoundaryProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorBoundaryProps) {
    useEffect(() => {
        analyticsService.trackError('client_uncaught', error.message, {
            stack: error.stack,
            endpoint:
                typeof window !== 'undefined'
                    ? window.location.pathname + window.location.search
                    : undefined,
        });
    }, [error]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-guillotine-bg p-6">
            <div className="max-w-md w-full rounded-2xl border border-guillotine-border bg-guillotine-bg-secondary/40 p-8 text-center">
                <h1 className="text-xl font-semibold text-guillotine-text mb-2">
                    Something went wrong
                </h1>
                <p className="text-sm text-guillotine-text-secondary mb-6">
                    We&apos;ve been notified. You can retry the page, or head
                    back to the home screen.
                </p>
                {error.digest && (
                    <p className="text-xs text-guillotine-text-secondary mb-6 font-mono">
                        ref: {error.digest}
                    </p>
                )}
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={reset}
                        className="px-4 py-2 rounded-lg bg-guillotine-accent text-black text-sm font-medium hover:bg-guillotine-accent-hover transition-colors"
                    >
                        Try again
                    </button>
                    <Link
                        href="/"
                        className="px-4 py-2 rounded-lg border border-guillotine-border text-guillotine-text text-sm font-medium hover:bg-guillotine-bg-secondary transition-colors"
                    >
                        Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
