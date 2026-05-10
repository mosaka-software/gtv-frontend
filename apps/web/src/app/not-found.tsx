import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';

export default function NotFound() {
    return (
        <AppShell>
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
                <p className="text-guillotine-text-secondary text-sm uppercase tracking-widest mb-4">404</p>
                <h1 className="text-3xl sm:text-4xl font-[family-name:var(--font-display)] text-diamond leading-tight tracking-wide mb-4">
                    Looks like you got lost.
                </h1>
                <p className="text-guillotine-text-secondary text-lg italic mb-10">
                    We&apos;re here to help you keep swimming.
                </p>
                <Link
                    href="/"
                    className="text-guillotine-accent hover:text-guillotine-accent-hover transition-colors text-sm font-medium tracking-wide"
                >
                    Back to home
                </Link>
            </div>
        </AppShell>
    );
}
