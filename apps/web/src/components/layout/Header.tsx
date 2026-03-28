'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthContext } from '@/providers/AuthProvider';
import { Button } from '@/components/shared/Button';
import { useScrollPosition } from '@/hooks/useScrollPosition';

export function Header() {
    const { userId, signOut } = useAuthContext();
    const scrollY = useScrollPosition();
    const scrolled = scrollY > 80;

    return (
        <motion.header
            className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
            style={{
                backgroundColor: scrolled ? 'rgba(0,0,0,0.85)' : 'transparent',
                backdropFilter: scrolled ? 'blur(20px)' : 'none',
                WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
                borderBottom: scrolled
                    ? '1px solid rgba(28,28,28,0.8)'
                    : '1px solid transparent',
            }}
        >
            <div className="max-w-7xl mx-auto px-4 h-14 md:h-16 flex items-center justify-between">
                <Link href="/" className="text-xl font-bold tracking-tight">
                    GUILLOTINE
                </Link>

                <nav className="flex items-center gap-4">
                    {userId ? (
                        <Button variant="ghost" onClick={signOut} className="text-sm">
                            Sign Out
                        </Button>
                    ) : (
                        <Link href="/sign-in">
                            <Button variant="secondary" className="text-sm">
                                Sign In
                            </Button>
                        </Link>
                    )}
                </nav>
            </div>
        </motion.header>
    );
}
