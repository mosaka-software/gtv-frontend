'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fundingService } from '@guillotine/shared';

type Status = 'loading' | 'success' | 'error';

function UnsubscribeInner() {
    const params = useSearchParams();
    const [status, setStatus] = useState<Status>('loading');

    useEffect(() => {
        const email = params.get('e');
        const token = params.get('t');
        if (!email || !token) {
            setStatus('error');
            return;
        }
        fundingService
            .unsubscribe(email, token)
            .then(() => setStatus('success'))
            .catch(() => setStatus('error'));
    }, [params]);

    return (
        <div className="w-full max-w-xl">
            <p className="font-[family-name:var(--font-display)] text-guillotine-text tracking-[6px] uppercase text-sm mb-8">
                Greenlight
            </p>
            {status === 'loading' && (
                <p className="text-guillotine-text-secondary text-sm">Updating your preferences…</p>
            )}
            {status === 'success' && (
                <>
                    <h1 className="text-guillotine-text text-2xl leading-snug mb-4">You&apos;re unsubscribed.</h1>
                    <p className="text-guillotine-text-secondary text-sm leading-relaxed">
                        Done. You won&apos;t get any more funding matches from us. No hard feelings. If you change
                        your mind, you can sign up again anytime.
                    </p>
                    <Link href="/funding" className="mt-6 inline-block text-guillotine-accent hover:text-guillotine-accent-hover underline underline-offset-2 text-sm">
                        Sign up again →
                    </Link>
                </>
            )}
            {status === 'error' && (
                <>
                    <h1 className="text-guillotine-text text-2xl leading-snug mb-4">This link didn&apos;t work.</h1>
                    <p className="text-guillotine-text-secondary text-sm leading-relaxed">
                        It might have expired or gotten mistyped. Reply to any email from us and we&apos;ll take you
                        off the list by hand.
                    </p>
                </>
            )}
        </div>
    );
}

export default function FundingUnsubscribePage() {
    return (
        <main className="min-h-screen bg-guillotine-bg flex flex-col items-center justify-center px-6 py-20">
            <Suspense fallback={null}>
                <UnsubscribeInner />
            </Suspense>
        </main>
    );
}
