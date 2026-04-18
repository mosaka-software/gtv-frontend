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
                                Your purchase is confirmed. We created a Guillotine account for you — check your email to sign in and start watching.
                            </p>
                            <p className="text-xs text-guillotine-text-secondary mb-6">
                                Already have an account with that email?{' '}
                                <button
                                    onClick={() => router.push('/sign-in')}
                                    className="text-guillotine-accent hover:underline"
                                >
                                    Sign in
                                </button>
                                {' '}and your purchase will be there.
                            </p>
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
