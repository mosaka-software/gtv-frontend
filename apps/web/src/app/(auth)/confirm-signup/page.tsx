'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabase, whitelistService } from '@guillotine/shared';
import { styles } from '@/components/auth/AuthForm.styles';

type PageState = 'loading' | 'confirmed' | 'invalid';

export default function ConfirmSignupPage() {
    const router = useRouter();
    const [pageState, setPageState] = useState<PageState>('loading');
    // Whitelisted creators are routed through the onboarding wizard; everyone
    // else lands on the profile page like before.
    const [postConfirmHref, setPostConfirmHref] = useState<string>('/profile');
    const [postConfirmLabel, setPostConfirmLabel] = useState<string>('Complete my profile');

    useEffect(() => {
        const hash = window.location.hash;
        if (hash) {
            const params = new URLSearchParams(hash.slice(1));
            if (params.get('error')) {
                setPageState('invalid');
                return;
            }
        }

        const supabase = getSupabase();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session) {
                setPageState('confirmed');
            }
        });

        supabase.auth.getSession().then(({ data }) => {
            if (data.session) {
                setPageState('confirmed');
            } else {
                const timer = setTimeout(() => {
                    setPageState(prev => prev === 'loading' ? 'invalid' : prev);
                }, 3000);
                return () => clearTimeout(timer);
            }
        });

        return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Once confirmed, check whitelist so the CTA points to the right place.
    // Best-effort: on failure we keep the default /profile destination.
    useEffect(() => {
        if (pageState !== 'confirmed') return;
        let cancelled = false;
        whitelistService
            .check()
            .then(({ whitelisted }) => {
                if (cancelled) return;
                if (whitelisted) {
                    setPostConfirmHref('/onboarding');
                    setPostConfirmLabel('Set up your filmmaker tools');
                }
            })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [pageState]);

    if (pageState === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className={styles.root}>
                    <p className="text-center text-white/50 text-sm tracking-wide animate-pulse">
                        Confirming your account…
                    </p>
                </div>
            </div>
        );
    }

    if (pageState === 'invalid') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className={styles.root}>
                    <h1 className={styles.title}>Link Expired</h1>
                    <p className="text-center text-white/50 text-sm leading-relaxed mt-4">
                        This confirmation link is no longer valid. Try signing in, or reach out at{' '}
                        <a href="mailto:team@dory.world" className={styles.footerLink}>
                            team@dory.world
                        </a>
                        .
                    </p>
                    <div className="mt-8 flex flex-col gap-3">
                        <Link href="/sign-in" className={styles.submitBtn + ' block text-center'}>
                            Sign in
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className={styles.root}>
                <h1 className={styles.title}>You&apos;re in.</h1>
                <p className="text-center text-white/50 text-sm leading-relaxed mb-8">
                    Your email is confirmed. Set up your profile to help us get your work in front of the right people.
                </p>
                <div className="flex flex-col gap-3">
                    <Link
                        href={postConfirmHref}
                        className={styles.submitBtn + ' block text-center'}
                    >
                        {postConfirmLabel}
                    </Link>
                    <button
                        onClick={() => router.push('/')}
                        className="w-full text-center text-xs text-white/30 hover:text-white/50 transition-colors py-2"
                    >
                        Maybe later
                    </button>
                </div>
            </div>
        </div>
    );
}
