'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/shared/Button';

export function AuthOverlay() {
    return (
        <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            <motion.div
                className="bg-guillotine-bg-secondary/90 backdrop-blur-xl rounded-2xl p-8 max-w-md w-full mx-4 text-center"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            >
                <h2 className="text-3xl font-bold tracking-tight mb-3">
                    Welcome to Guillotine
                </h2>
                <p className="text-guillotine-text-secondary mb-8">
                    Discover and invest in bold indie film. Sign up to explore series, watch episodes, and support creators.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link href="/sign-up">
                        <Button variant="primary" className="w-full sm:w-auto">
                            Sign Up
                        </Button>
                    </Link>
                    <Link href="/sign-in">
                        <Button variant="secondary" className="w-full sm:w-auto">
                            Sign In
                        </Button>
                    </Link>
                </div>
            </motion.div>
        </motion.div>
    );
}
