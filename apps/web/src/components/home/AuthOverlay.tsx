'use client';

import Link from 'next/link';
import { GlassModal } from '@/components/shared/GlassModal';

export function AuthOverlay() {
    return (
        <GlassModal onClose={() => {}} showCloseButton={false}>
            <p className="font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-2">
                Guillotine
            </p>
            <p className="text-guillotine-text-secondary text-sm mb-8 leading-relaxed">
                Discover and invest in bold indie film.
            </p>
            <div className="flex flex-col gap-3">
                <Link href="/sign-up" className="block">
                    <button className="w-full py-2.5 rounded-full border border-guillotine-accent/50 bg-guillotine-accent/[0.08] text-guillotine-accent text-sm font-semibold tracking-wide hover:bg-guillotine-accent/15 hover:border-guillotine-accent/70 transition-all duration-200 cursor-pointer">
                        Sign Up
                    </button>
                </Link>
                <Link href="/sign-in" className="block">
                    <button className="w-full py-2.5 rounded-full border border-white/15 bg-white/[0.04] text-guillotine-text text-sm font-medium tracking-wide hover:bg-white/8 hover:border-white/25 transition-all duration-200 cursor-pointer">
                        Sign In
                    </button>
                </Link>
            </div>
        </GlassModal>
    );
}
