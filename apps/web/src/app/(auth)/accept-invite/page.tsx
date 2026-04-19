'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@guillotine/shared';
import { styles } from '@/components/auth/AuthForm.styles';

type PageState = 'loading' | 'set-password' | 'success' | 'invalid';

export default function AcceptInvitePage() {
    const router = useRouter();
    const [pageState, setPageState] = useState<PageState>('loading');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Supabase JS automatically picks up the #access_token from the URL hash
        // and fires onAuthStateChange with event SIGNED_IN when the invite token
        // is exchanged. We just need to wait for that.
        const supabase = getSupabase();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session) {
                setPageState('set-password');
            } else if (event === 'SIGNED_OUT' || (!session && pageState === 'loading')) {
                // Give Supabase a moment to pick up the hash before declaring invalid
            }
        });

        // Also check if a session already exists (e.g. page reloaded after token exchange)
        supabase.auth.getSession().then(({ data }) => {
            if (data.session) {
                setPageState('set-password');
            } else {
                // Wait up to 3s for the hash exchange before showing invalid
                const timer = setTimeout(() => {
                    setPageState(prev => prev === 'loading' ? 'invalid' : prev);
                }, 3000);
                return () => clearTimeout(timer);
            }
        });

        return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }
        if (password !== confirm) {
            setError('Passwords do not match.');
            return;
        }

        setIsLoading(true);
        const supabase = getSupabase();
        const { error: updateError } = await supabase.auth.updateUser({ password });
        setIsLoading(false);

        if (updateError) {
            setError(updateError.message);
            return;
        }

        setPageState('success');
        setTimeout(() => router.push('/'), 2000);
    };

    if (pageState === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className={styles.root}>
                    <p className="text-center text-white/50 text-sm tracking-wide animate-pulse">
                        Verifying your invite…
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
                        This invite link is no longer valid. If you need access, reach out at{' '}
                        <a href="mailto:guillotinethestartup@gmail.com" className={styles.footerLink}>
                            guillotinethestartup@gmail.com
                        </a>
                        .
                    </p>
                </div>
            </div>
        );
    }

    if (pageState === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className={styles.root}>
                    <h1 className={styles.title}>You&apos;re in</h1>
                    <p className="text-center text-white/50 text-sm mt-4">
                        Password set. Taking you home…
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className={styles.root}>
                <h1 className={styles.title}>Set Your Password</h1>
                <p className="text-center text-white/40 text-xs tracking-wide mb-8 leading-relaxed">
                    Your Guillotine TV account is ready.<br />Choose a password to finish setting it up.
                </p>

                <form onSubmit={handleSubmit} className={styles.fieldGroup}>
                    <div>
                        <label className={styles.label}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                            className={styles.input}
                            placeholder="••••••••"
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className={styles.label}>Confirm Password</label>
                        <input
                            type="password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            required
                            minLength={8}
                            className={styles.input}
                            placeholder="••••••••"
                        />
                    </div>

                    {error && <p className={styles.error}>{error}</p>}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={styles.submitBtn}
                    >
                        {isLoading ? 'Saving…' : 'Set Password & Continue'}
                    </button>
                </form>
            </div>
        </div>
    );
}
