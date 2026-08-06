'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const PUBLIC_PATHS = ['/waitlist', '/about', '/internal', '/one-pager', '/funding'];
const SESSION_KEY = 'dory_site_auth';

function isPublic(pathname: string) {
    return PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'));
}

export function SiteGuard({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const [authed, setAuthed] = useState(false);
    const [checked, setChecked] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isPublic(pathname)) {
            setAuthed(true);
        } else {
            setAuthed(sessionStorage.getItem(SESSION_KEY) === 'true');
        }
        setChecked(true);
    }, [pathname]);

    async function handleSubmit() {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/site-auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });
            if (res.ok) {
                sessionStorage.setItem(SESSION_KEY, 'true');
                setAuthed(true);
            } else {
                setError('Wrong password.');
                setPassword('');
            }
        } catch {
            setError('Something went wrong. Try again.');
        } finally {
            setLoading(false);
        }
    }

    const locked = checked && !authed && !isPublic(pathname);

    return (
        <>
            <div className={locked ? 'blur-md pointer-events-none select-none' : undefined}>
                {children}
            </div>

            <AnimatePresence>
                {locked && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <motion.div
                            className="border border-white/10 bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 max-w-sm w-full text-center"
                            initial={{ opacity: 0, y: 16, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.98 }}
                            transition={{ duration: 0.25, delay: 0.05 }}
                        >
                            <p className="font-[family-name:var(--font-display)] text-[#F0ECE5] tracking-[4px] uppercase text-xl mb-2">
                                Dory
                            </p>
                            <p className="text-[#8A8578] text-sm mb-6">
                                Private preview.
                            </p>

                            {error && (
                                <p className="text-red-400 text-xs mb-3">{error}</p>
                            )}

                            <input
                                type="password"
                                placeholder="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
                                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-[#F0ECE5] placeholder-[#8A8578]/60 focus:outline-none focus:border-white/30 transition-colors mb-3 text-sm text-center tracking-widest"
                                autoFocus
                            />

                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="w-full py-2.5 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Checking…' : 'Enter'}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
