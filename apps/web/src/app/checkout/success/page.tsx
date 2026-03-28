'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { GlassCard } from '@/components/shared/GlassCard';
import { Button } from '@/components/shared/Button';

function CheckoutSuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        if (!sessionId) {
            router.push('/');
        }
    }, [sessionId, router]);

    return (
        <AppShell>
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <GlassCard className="max-w-md w-full p-8 text-center">
                    <div className="text-4xl mb-4">&#10003;</div>
                    <h1 className="text-2xl font-bold mb-2">Purchase Complete</h1>
                    <p className="text-guillotine-text-secondary mb-6">
                        You now have access to the episode. Enjoy watching!
                    </p>
                    <Button onClick={() => router.back()}>
                        Back to Episode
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
