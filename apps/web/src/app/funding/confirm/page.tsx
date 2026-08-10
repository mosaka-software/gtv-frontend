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
                Greenlight
            </p>
            {status === 'loading' && (
                <p className="text-guillotine-text-secondary text-sm">Confirming your email…</p>
            )}
            {status === 'success' && (
                <>
                    <h1 className="text-guillotine-text text-2xl leading-snug mb-4">You&apos;re in.</h1>
                    <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-8">
                        Your first batch of matched funding is on the way. We use a predictive model to match you to
                        opportunities, and a real person on the team reviews every match before it goes out. We built
                        that model in-house too, in case that earns us any brownie points with you :) Reply to any
                        email from us anytime, we read them.
                    </p>

                    <div className="border border-white/10 rounded-2xl p-6 mb-6">
                        <p className="font-[family-name:var(--font-display)] text-guillotine-text tracking-[3px] uppercase text-xs mb-3">
                            While you&apos;re here
                        </p>
                        <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-4">
                            Greenlight is part of Dory, a home for independent filmmakers. Put your work on Dory and
                            we don&apos;t take a cut of what it earns. We&apos;re building a place where the money, the
                            audience, and the community go to the people doing the work, not the platform.
                        </p>
                        <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-5">
                            And the more of your work that lives on Dory, the sharper your matches get, because our
                            team can actually see what you make.
                        </p>
                        <div className="flex flex-col gap-2">
                            <Link href="/sign-up" className="text-guillotine-accent hover:text-guillotine-accent-hover underline underline-offset-2 text-sm">
                                Put your work on Dory →
                            </Link>
                            <Link href="/about" className="text-guillotine-accent hover:text-guillotine-accent-hover underline underline-offset-2 text-sm">
                                Read what we&apos;re building →
                            </Link>
                        </div>
                    </div>
                </>
            )}
            {status === 'error' && (
                <>
                    <h1 className="text-guillotine-text text-2xl leading-snug mb-4">This link didn&apos;t work.</h1>
                    <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-6">
                        It might have expired or gotten mistyped. Re-submit the survey and we&apos;ll send a fresh one.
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
