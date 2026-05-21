'use client';

import { whitelistService } from '@guillotine/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Variant = 'insurgent' | 'generational' | 'pragmatic';

const VARIANTS: Variant[] = ['insurgent', 'generational', 'pragmatic'];
const SESSION_KEY = 'dory_waitlist_variant';

const VARIANT_LABEL: Record<Variant, 'A' | 'B' | 'C'> = {
    insurgent: 'A',
    generational: 'B',
    pragmatic: 'C',
};

const MAILTO_SUBJECT: Record<Variant, string> = {
    insurgent: 'Dory%20%E2%80%94%20interested%20%5BA%5D',
    generational: 'Dory%20%E2%80%94%20interested%20%5BB%5D',
    pragmatic: 'Dory%20%E2%80%94%20interested%20%5BC%5D',
};

interface CopyBlock {
    hook: string;
    body: string;
    ctaHeading: string;
    ctaSubtext: string;
    secondaryCta: string;
    footerLinkLabel: string;
}

const COPY: Record<Variant, CopyBlock> = {
    insurgent: {
        hook: 'Audiences are already choosing the next generation of filmmakers. Festivals, studios, and agencies are choosing remakes from 1997. Dory is built around the audience — not the people who said no.',
        body: 'A platform that lets independent filmmakers sell, stream, and crowdfund their work directly — and uses your audience signal to pair you with the brands, co-producers, and investors most likely to back what comes next. No submission fees. No gatekeepers between you and your next budget.',
        ctaHeading: 'Get in early.',
        ctaSubtext: 'Filmmaker waitlist for first access when we open the platform.',
        secondaryCta: 'Not a filmmaker but want in? Brands, advisors, investors, journalists —',
        footerLinkLabel: 'Want the full thesis?',
    },
    generational: {
        hook: "The film that defines this generation is being made right now by someone you've probably never heard of. Their audience already exists. Dory is the platform that turns that audience into capital — so the next masterpiece doesn't have to be a miracle.",
        body: 'A platform that lets independent filmmakers sell, stream, and crowdfund their work directly — and uses audience engagement to pair them with the brands, co-producers, and investors who should already be backing them. The bridge between making something an audience loves and getting paid to make the next one.',
        ctaHeading: 'Be part of this from the start.',
        ctaSubtext: 'Filmmaker waitlist for first access when we open the platform.',
        secondaryCta: 'Not a filmmaker but ready to help shape this? Brands, advisors, investors, kindred souls —',
        footerLinkLabel: 'Want the full vision?',
    },
    pragmatic: {
        hook: "Audience signal is the new green light. The infrastructure to turn it into capital doesn't exist yet — that's what we're building.",
        body: "Dory is a predictive matchmaking platform for independent filmmakers. Sell and stream your work directly. Crowdfund your next project. And get paired with the brands, co-producers, and investors most likely to back you — based on your audience's actual behavior, not who you know.",
        ctaHeading: 'Filmmaker waitlist.',
        ctaSubtext: 'First access to the platform when we open it up.',
        secondaryCta: 'Brand, advisor, investor, or other? —',
        footerLinkLabel: 'Full thesis:',
    },
};

function assignVariant(): Variant {
    const stored = sessionStorage.getItem(SESSION_KEY) as Variant | null;
    if (stored && VARIANTS.includes(stored)) return stored;
    const assigned = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
    sessionStorage.setItem(SESSION_KEY, assigned);
    return assigned;
}

export default function WaitlistPage() {
    const [variant, setVariant] = useState<Variant | null>(null);
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setVariant(assignVariant());
    }, []);

    async function handleSubmit() {
        if (!variant) return;
        const trimmed = email.trim();
        if (!trimmed || !trimmed.includes('@')) {
            setError('Please enter a valid email.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await whitelistService.joinWaitlist(trimmed, variant);
            setSubmitted(true);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    if (!variant) return null;

    const copy = COPY[variant];
    const mailtoHref = `mailto:team@dory.world?subject=${MAILTO_SUBJECT[variant]}`;

    return (
        <main className="min-h-screen bg-[#000000] flex flex-col items-center justify-center px-6 py-20">
            <div className="w-full max-w-xl">

                {/* Wordmark */}
                <p className="font-[family-name:var(--font-display)] text-[#F0ECE5] tracking-[6px] uppercase text-sm mb-16">
                    Dory
                </p>

                {/* Hook */}
                <h1 className="text-[#F0ECE5] text-2xl leading-snug font-normal mb-8">
                    {copy.hook}
                </h1>

                {/* Body */}
                <p className="text-[#8A8578] text-sm leading-relaxed mb-14">
                    {copy.body}
                </p>

                {/* Primary CTA */}
                <div className="border-t border-[#1C1C1C] pt-10">
                    <p className="text-[#F0ECE5] text-base font-semibold mb-1">
                        {copy.ctaHeading}
                    </p>
                    <p className="text-[#8A8578] text-sm mb-6">
                        {copy.ctaSubtext}
                    </p>

                    {submitted ? (
                        <p className="text-[#F0ECE5] text-sm">
                            You&apos;re on the list. We&apos;ll be in touch.
                        </p>
                    ) : (
                        <>
                            {error && (
                                <p className="text-red-400 text-xs mb-3">{error}</p>
                            )}
                            <div className="flex gap-3">
                                <input
                                    type="email"
                                    placeholder="your email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
                                    className="flex-1 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-[#F0ECE5] placeholder-[#8A8578]/60 focus:outline-none focus:border-white/30 transition-colors text-sm"
                                    autoFocus
                                />
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="px-6 py-3 rounded-xl border border-white/20 bg-white/[0.06] text-[#F0ECE5] text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/40 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    {loading ? 'Submitting…' : 'Join the waitlist'}
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Secondary CTA */}
                <p className="text-[#8A8578] text-sm mt-10 leading-relaxed">
                    {copy.secondaryCta}{' '}
                    <a
                        href={mailtoHref}
                        className="text-[#C4D8E8] hover:text-[#DCE8F2] transition-colors underline underline-offset-2"
                    >
                        write us at team@dory.world
                    </a>
                    .
                </p>

                {/* Footer link to /about */}
                <p className="text-[#8A8578] text-xs mt-16">
                    {copy.footerLinkLabel}{' '}
                    <Link
                        href="/about"
                        className="text-[#8A8578] hover:text-[#F0ECE5] transition-colors underline underline-offset-2"
                    >
                        dory.world/about
                    </Link>
                </p>

            </div>
        </main>
    );
}
