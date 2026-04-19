'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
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

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await onSubmit(email, password);
        if (result.error) {
            setError(result.error);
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
                        onChange={(e) => setEmail(e.target.value)}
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
                        onChange={(e) => setPassword(e.target.value)}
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
