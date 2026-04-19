'use client';

import { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { GlassCard } from '@/components/shared/GlassCard';
import { Button } from '@/components/shared/Button';
import { useCheckoutSuccess } from './useCheckoutSuccess';
import { styles } from './CheckoutSuccess.styles';

function CheckoutSuccessContent() {
    const { router, showGuestBanner } = useCheckoutSuccess();

    return (
        <AppShell>
            <div className={styles.container}>
                <GlassCard className={styles.card}>
                    <div className={styles.checkmark}>&#10003;</div>
                    <h1 className={styles.heading}>Purchase Complete</h1>

                    {showGuestBanner ? (
                        <>
                            <p className={styles.body}>
                                The episode is yours. We&apos;ve created a Guillotine account for you — check your email to set a password, then sign in to watch. Or sign in right now if you already have an account with that email.
                            </p>
                            <button
                                onClick={() => router.push('/sign-in')}
                                className="w-full py-2.5 rounded-lg bg-guillotine-accent text-black text-sm font-semibold hover:opacity-90 transition-opacity mb-2"
                            >
                                Sign in &amp; watch now
                            </button>
                        </>
                    ) : (
                        <p className={styles.body}>
                            You now have access to the episode. Enjoy watching!
                        </p>
                    )}

                    <Button onClick={() => router.back()}>
                        {showGuestBanner ? 'Back' : 'Back to Episode'}
                    </Button>
                </GlassCard>
            </div>
        </AppShell>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense>
            <CheckoutSuccessContent />
        </Suspense>
    );
}
