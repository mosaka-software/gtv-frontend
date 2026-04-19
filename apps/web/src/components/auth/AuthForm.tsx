'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { GlassCard } from '@/components/shared/GlassCard';
import { Button } from '@/components/shared/Button';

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
        <GlassCard className="w-full max-w-md p-8">
            <h1 className="text-2xl font-bold mb-6">
                {mode === 'sign-in' ? 'Sign In' : 'Create Account'}
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm text-guillotine-text-secondary mb-1.5">
                        Email
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-xl bg-guillotine-bg border border-guillotine-border text-guillotine-text placeholder-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent transition-colors"
                        placeholder="you@example.com"
                    />
                </div>

                <div>
                    <label className="block text-sm text-guillotine-text-secondary mb-1.5">
                        Password
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full px-4 py-3 rounded-xl bg-guillotine-bg border border-guillotine-border text-guillotine-text placeholder-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent transition-colors"
                        placeholder="••••••••"
                    />
                </div>

                {error && (
                    <p className="text-red-400 text-sm">{error}</p>
                )}

                <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading
                        ? 'Loading...'
                        : mode === 'sign-in'
                            ? 'Sign In'
                            : 'Create Account'}
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-guillotine-text-secondary">
                {mode === 'sign-in' ? (
                    <>
                        Don&apos;t have an account?{' '}
                        <Link href="/sign-up" className="text-guillotine-accent hover:text-guillotine-accent-hover transition-colors">
                            Sign up
                        </Link>
                    </>
                ) : (
                    <>
                        Already have an account?{' '}
                        <Link href="/sign-in" className="text-guillotine-accent hover:text-guillotine-accent-hover transition-colors">
                            Sign in
                        </Link>
                    </>
                )}
            </p>
        </GlassCard>
    );
}
