'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { analyticsService } from '@guillotine/shared';
import { styles } from './AuthForm.styles';

interface AuthFormProps {
    mode: 'sign-in' | 'sign-up';
    onSubmit: (email: string, password: string) => Promise<{ error?: string }>;
}

export function AuthForm({ mode, onSubmit }: AuthFormProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    // Fire signup_started exactly once per form mount — the moment the user
    // first touches a field. Funnel telemetry needs the top of the funnel.
    const startedFiredRef = useRef(false);

    const trackFirstInteraction = () => {
        if (startedFiredRef.current || mode !== 'sign-up') return;
        startedFiredRef.current = true;
        analyticsService.track('signup_started');
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await onSubmit(email, password);
        if (result.error) {
            setError(result.error);
            if (mode === 'sign-up') {
                analyticsService.trackError('signup_failed', result.error, {
                    endpoint: 'auth/sign-up',
                });
            }
        }
        setIsLoading(false);
    };

    return (
        <div className={styles.root}>
            <h1 className={styles.title}>
                {mode === 'sign-in' ? 'Sign In' : 'Sign Up'}
            </h1>

            <form onSubmit={handleSubmit} className={styles.fieldGroup}>
                <div>
                    <label className={styles.label}>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                            trackFirstInteraction();
                            setEmail(e.target.value);
                        }}
                        onFocus={trackFirstInteraction}
                        required
                        className={styles.input}
                        placeholder="you@example.com"
                    />
                </div>

                <div>
                    <label className={styles.label}>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => {
                            trackFirstInteraction();
                            setPassword(e.target.value);
                        }}
                        onFocus={trackFirstInteraction}
                        required
                        minLength={6}
                        className={styles.input}
                        placeholder="••••••••"
                    />
                </div>

                {error && <p className={styles.error}>{error}</p>}

                <button type="submit" disabled={isLoading} className={styles.submitBtn}>
                    {isLoading
                        ? 'Loading...'
                        : mode === 'sign-in'
                            ? 'Sign In'
                            : 'Create Account'}
                </button>
            </form>

            <p className={styles.footer}>
                {mode === 'sign-in' ? (
                    <>
                        Don&apos;t have an account?{' '}
                        <Link href="/sign-up" className={styles.footerLink}>Sign up</Link>
                    </>
                ) : (
                    <>
                        Already have an account?{' '}
                        <Link href="/sign-in" className={styles.footerLink}>Sign in</Link>
                    </>
                )}
            </p>
        </div>
    );
}
