'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fundingService } from '@guillotine/shared';

type Status = 'loading' | 'success' | 'error';

function ConfirmInner() {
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
            .confirmEmail(email, token)
            .then(() => setStatus('success'))
            .catch(() => setStatus('error'));
    }, [params]);

    return (
        <div className="w-full max-w-xl">
            <p className="font-[family-name:var(--font-display)] text-guillotine-text tracking-[6px] uppercase text-sm mb-8">
                Sow Fund Radar
            </p>
            {status === 'loading' && (
                <p className="text-guillotine-text-secondary text-sm">Confirming your email…</p>
            )}
            {status === 'success' && (
                <>
                    <h1 className="text-guillotine-text text-2xl leading-snug mb-4">You&apos;re confirmed.</h1>
                    <p className="text-guillotine-text-secondary text-sm leading-relaxed">
                        Your first issue of matched funding is on its way, reviewed by folks on our team before it
                        lands in your inbox. Reply to any email and we&apos;ll actually read it.
                    </p>
                </>
            )}
            {status === 'error' && (
                <>
                    <h1 className="text-guillotine-text text-2xl leading-snug mb-4">This link didn&apos;t work.</h1>
                    <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-6">
                        The confirmation link may have expired or been mistyped. You can re-submit the survey and
                        we&apos;ll send a fresh link.
                    </p>
                    <Link href="/funding" className="text-guillotine-accent hover:text-guillotine-accent-hover underline underline-offset-2 text-sm">
                        Back to the survey →
                    </Link>
                </>
            )}
        </div>
    );
}

export default function FundingConfirmPage() {
    return (
        <main className="min-h-screen bg-guillotine-bg flex flex-col items-center justify-center px-6 py-20">
            <Suspense fallback={null}>
                <ConfirmInner />
            </Suspense>
        </main>
    );
}
