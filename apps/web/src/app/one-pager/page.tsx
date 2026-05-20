'use client';

import { motion } from 'framer-motion';

const inView = {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' } },
};

const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } },
};

const viewport = { once: true, margin: '-60px' };

function SectionLabel({ text }: { text: string }) {
    const words = text.split(' ');
    return (
        <div className="flex items-baseline gap-2.5 mb-6">
            {words.map((word, i) => (
                <span
                    key={i}
                    className="font-display text-sm"
                    style={{ color: '#C4D8E8', letterSpacing: '0.18em' }}
                >
                    {word}
                </span>
            ))}
        </div>
    );
}

function Divider() {
    return <div className="h-px w-full" style={{ backgroundColor: 'rgba(196,216,232,0.1)' }} />;
}

export default function OnePager() {
    return (
        <div className="aperture-bg min-h-screen text-guillotine-text">
            <div className="max-w-4xl mx-auto px-8 py-24 flex flex-col gap-20">

                {/* ── HEADER ───────────────────────────────── */}
                <motion.header
                    className="text-center"
                    initial="hidden"
                    animate="visible"
                    variants={stagger}
                >
                    <motion.h1
                        variants={inView}
                        className="font-display text-9xl tracking-[0.18em] mb-6"
                        style={{ color: '#F0ECE5' }}
                    >
                        DORY
                    </motion.h1>
                    <motion.p
                        variants={inView}
                        className="text-xl leading-relaxed"
                        style={{ color: '#b8b4ad' }}
                    >
                        Turning independent films into brand partnerships —<br />
                        and brand budgets into great stories.
                    </motion.p>
                </motion.header>

                <Divider />

                {/* ── THE BIG IDEA ──────────────────────────── */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewport}
                    variants={stagger}
                >
                    <motion.div variants={inView}>
                        <SectionLabel text="THE IDEA" />
                    </motion.div>
                    <motion.p
                        variants={inView}
                        className="text-3xl leading-relaxed font-light"
                        style={{ color: '#F0ECE5' }}
                    >
                        Audience-proven stories deserve a path to capital.
                        Today they don&apos;t have one.{' '}
                        <span style={{ color: '#C4D8E8' }}>Dory is building it.</span>
                    </motion.p>
                </motion.section>

                <Divider />

                {/* ── PROBLEM + SOLUTION ───────────────────── */}
                <motion.div
                    className="grid grid-cols-2 gap-12"
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewport}
                    variants={stagger}
                >
                    {[
                        {
                            label: 'PROBLEM',
                            text: 'Today, filmmakers and the brands, co-producers, and investors who would back them find each other through luck and relationships — not through data about whose audiences already overlap. Capital is mis-deployed; stories go underfunded.',
                        },
                        {
                            label: 'SOLUTION',
                            text: 'Predictive matching that turns audience signal into smart co-production recommendations — capital for filmmakers, conviction for brands.',
                        },
                    ].map(s => (
                        <motion.div key={s.label} variants={inView}>
                            <SectionLabel text={s.label} />
                            <p className="text-base leading-relaxed" style={{ color: '#b8b4ad' }}>{s.text}</p>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ── THREE PILLARS ─────────────────────────── */}
                <motion.div
                    className="grid grid-cols-3 gap-5"
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewport}
                    variants={stagger}
                >
                    {[
                        {
                            title: 'Title Economies',
                            desc: 'Every film operates as its own market — performance tied to that individual title.',
                        },
                        {
                            title: 'Intelligent Matching',
                            desc: 'Engagement signals pair filmmakers with the brands, co-pros, and investors whose audiences already align.',
                        },
                        {
                            title: 'Monetization Pathways',
                            desc: 'Paywalled streaming, crowdfunding, merch, income rights, brand co-productions.',
                        },
                    ].map(p => (
                        <motion.div
                            key={p.title}
                            variants={inView}
                            className="rounded-2xl p-6 flex flex-col gap-3"
                            style={{
                                backgroundColor: 'rgba(196,216,232,0.04)',
                                border: '1px solid rgba(196,216,232,0.1)',
                            }}
                        >
                            <p className="font-display text-xl text-guillotine-text">{p.title}</p>
                            <p className="text-sm leading-relaxed" style={{ color: '#b8b4ad' }}>{p.desc}</p>
                        </motion.div>
                    ))}
                </motion.div>

                <Divider />

                {/* ── WHY NOW ──────────────────────────────── */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewport}
                    variants={stagger}
                >
                    <motion.div variants={inView}>
                        <SectionLabel text="WHY NOW / MARKET SIGNALS" />
                    </motion.div>

                    {/* Stats row */}
                    <motion.div
                        className="grid grid-cols-4 gap-4 mb-10"
                        variants={stagger}
                    >
                        {[
                            { stat: '$26.4B',      label: 'NA branded content market (2025)' },
                            { stat: '$11B→$26B',   label: 'Global vertical microdrama (2025→2030)' },
                            { stat: '$819M→$3.8B', label: 'US microdrama revenue (2024→2030, 28.4% CAGR)' },
                            { stat: '60%+',         label: 'Under-34 audiences discovering content via social' },
                        ].map(s => (
                            <motion.div
                                key={s.stat}
                                variants={inView}
                                className="rounded-xl p-5"
                                style={{
                                    backgroundColor: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                }}
                            >
                                <p className="font-display text-3xl text-guillotine-text mb-2">{s.stat}</p>
                                <p className="text-xs leading-relaxed" style={{ color: '#8A8578' }}>{s.label}</p>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Culture signals */}
                    <motion.div className="flex flex-col gap-4 mb-10" variants={stagger}>
                        {[
                            'Saint Laurent Productions (2023) — luxury brand crosses into film authorship.',
                            'SAG-AFTRA Verticals Agreement (Oct 2025) — Hollywood institutionally validates the format.',
                            'Obsession opens $17M on $1M budget (May 2026) — the audience already chose.',
                            'Only 2 of top 20 Hollywood 2024 releases were original content — the legacy system is exhausted.',
                        ].map((signal, i) => (
                            <motion.div key={i} variants={inView} className="flex items-start gap-4">
                                <div
                                    className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                                    style={{ backgroundColor: '#C4D8E8' }}
                                />
                                <p className="text-sm leading-relaxed" style={{ color: '#b8b4ad' }}>{signal}</p>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Structural shift callout */}
                    <motion.div
                        variants={inView}
                        className="rounded-2xl p-7"
                        style={{
                            backgroundColor: 'rgba(196,216,232,0.04)',
                            borderLeft: '3px solid #C4D8E8',
                        }}
                    >
                        <p className="text-lg leading-relaxed" style={{ color: '#F0ECE5' }}>
                            Brands becoming studios. Filmmakers needing capital. Studios needing signal.{' '}
                            <span style={{ color: '#C4D8E8' }}>
                                Dory is the financial and predictive infrastructure where all three meet.
                            </span>
                        </p>
                    </motion.div>
                </motion.section>

                <Divider />

                {/* ── WHY THIS TEAM ─────────────────────────── */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewport}
                    variants={stagger}
                >
                    <motion.div variants={inView}>
                        <SectionLabel text="WHY THIS TEAM" />
                    </motion.div>

                    {/* Founder */}
                    <motion.div variants={inView} className="mb-10">
                        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#8A8578' }}>
                            Founder
                        </p>
                        <p className="text-base leading-relaxed">
                            <span className="font-semibold text-guillotine-text">Thulani Vereen</span>
                            <span style={{ color: '#8A8578' }}> — </span>
                            <span style={{ color: '#b8b4ad' }}>
                                Microsoft engineer (5 yrs, Copilot/Create); Spelman Computer Science; 3.89 cumulative GPA; Phi Beta Kappa; BronzeLens Film Festival juror;
                                Brooklyn choreographer. Cultural-technical hybrid.
                            </span>
                        </p>
                    </motion.div>

                    <motion.div className="grid grid-cols-2 gap-12" variants={stagger}>
                        {/* Creative Collective */}
                        <motion.div variants={inView}>
                            <p className="text-xs uppercase tracking-widest mb-5" style={{ color: '#8A8578' }}>
                                Creative Collective
                            </p>
                            <div className="flex flex-col gap-4">
                                {[
                                    { name: 'Parker Foster', role: 'DGA Commercial Film Director; Soho House Film Liason; FilmmakerFridayNYC founder' },
                                    { name: 'ODawg',         role: '1.2M YT; confirmed design partner — co-pro proof case' },
                                    { name: 'Gary Little',   role: 'ADG designer; Proximity / A24 talks for upcoming feature' },
                                    { name: 'Ellis Flurry',  role: 'verticals creator; "HBO Girls But Boys"' },
                                ].map(m => (
                                    <div key={m.name} className="flex flex-wrap gap-x-2 gap-y-0.5">
                                        <span className="font-medium text-sm text-guillotine-text">{m.name}</span>
                                        <span className="text-sm" style={{ color: '#8A8578' }}>—</span>
                                        <span className="text-sm" style={{ color: '#b8b4ad' }}>{m.role}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Advisors */}
                        <motion.div variants={inView}>
                            <p className="text-xs uppercase tracking-widest mb-5" style={{ color: '#8A8578' }}>
                                Advisors
                            </p>
                            <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                                <span className="font-medium text-sm text-guillotine-text">Lelia Hampton</span>
                                <span className="text-sm" style={{ color: '#8A8578' }}>—</span>
                                <span className="text-sm" style={{ color: '#b8b4ad' }}>
                                    MIT ML/AI PhD; sourcing our ML lead via MIT channels
                                </span>
                            </div>
                        </motion.div>
                    </motion.div>
                </motion.section>

                <Divider />

                {/* ── TRACTION + ROADMAP ────────────────────── */}
                <motion.section
                    className="grid grid-cols-2 gap-12"
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewport}
                    variants={stagger}
                >
                    {[
                        {
                            label: 'WHERE WE ARE',
                            items: [
                                '1,177-person filmmaker WhatsApp community (warm, opt-in)',
                                'First 5 filmmakers targeted onboarding end of May',
                                'Backend + frontend live; streaming + payment + payout + upload + content management live in private preview',
                                'a16z Speedrun application submitted (decision June)',
                            ],
                        },
                        {
                            label: 'NEXT 6 MONTHS',
                            items: [
                                'Build predictive matching layer (ML lead in motion via MIT)',
                                'Onboard 50+ filmmakers; activate Discord community of filmmakers and brands',
                                'Land first 5 brand × filmmaker co-production matches',
                                'Pre-seed round to support ML hire + SF runway',
                            ],
                        },
                    ].map(col => (
                        <motion.div key={col.label} variants={inView}>
                            <SectionLabel text={col.label} />
                            <div className="flex flex-col gap-3">
                                {col.items.map((item, i) => (
                                    <div key={i} className="flex items-start gap-4">
                                        <div
                                            className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                                            style={{ backgroundColor: '#C4D8E8' }}
                                        />
                                        <p className="text-sm leading-relaxed" style={{ color: '#b8b4ad' }}>{item}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </motion.section>

                <Divider />

                {/* ── FOOTER ───────────────────────────────── */}
                <motion.footer
                    className="text-center pb-4"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={viewport}
                    transition={{ duration: 0.7 }}
                >
                    <p className="font-display text-3xl tracking-[0.2em] mb-3 text-guillotine-text">DORY</p>
                    <p className="text-sm" style={{ color: '#8A8578' }}>
                        thulanivereen@gmail.com &nbsp;·&nbsp; info@dory.world
                    </p>
                </motion.footer>

            </div>
        </div>
    );
}
