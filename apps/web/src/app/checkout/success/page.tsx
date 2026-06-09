'use client';

import { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { GlassCard } from '@/components/shared/GlassCard';
import { Button } from '@/components/shared/Button';
import { useCheckoutSuccess } from './useCheckoutSuccess';
import { styles } from './CheckoutSuccess.styles';

function CheckoutSuccessContent() {
    const { router, returnHref, returnLabel } = useCheckoutSuccess();

    return (
        <AppShell>
            <div className={styles.container}>
                <GlassCard className={styles.card}>
                    <div className={styles.checkmark}>&#10003;</div>
                    <h1 className={styles.heading}>Purchase Complete</h1>

                    <p className={styles.body}>
                        You now have access to the episode. Enjoy watching!
                    </p>

                    <Button onClick={() => router.push(returnHref)}>
                        {returnLabel}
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
