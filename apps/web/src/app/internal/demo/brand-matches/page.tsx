'use client';

import { motion } from 'framer-motion';

const container = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.15 } },
};

const card = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

interface Filmmaker {
    name: string;
    description: string;
    overlap: number;
    tags: string[];
    engagement: number;
    budget: string;
    gradient: string;
    isTop?: boolean;
}

const filmmakers: Filmmaker[] = [
    {
        name: 'ODawg',
        description: '1.2M YouTube subscribers · Documentary & narrative short-form',
        overlap: 87,
        tags: ['Creative entrepreneurs', 'Indie film fans', 'Urban Gen Z', 'TikTok crossover'],
        engagement: 9.1,
        budget: '$150K–$250K',
        gradient: 'linear-gradient(135deg, #1a4a5a 0%, #0d2030 60%, #0a1a28 100%)',
        isTop: true,
    },
    {
        name: 'Marisol Vega',
        description: '340K Instagram followers · Latinx indie cinema & visual storytelling',
        overlap: 73,
        tags: ['Design-forward audiences', 'Bilingual creatives', 'Millennial women 25–38'],
        engagement: 7.8,
        budget: '$80K–$130K',
        gradient: 'linear-gradient(135deg, #2a1a30 0%, #1a0f20 60%, #120a18 100%)',
    },
    {
        name: 'Eastside Frames',
        description: '91K YouTube · Emerging Atlanta-based collective, episodic drama',
        overlap: 64,
        tags: ['Southern urban audience', 'Gen Z 18–26', 'Social-first consumers'],
        engagement: 6.9,
        budget: '$45K–$75K',
        gradient: 'linear-gradient(135deg, #1a2810 0%, #0f1c08 60%, #0a1205 100%)',
    },
];

function VennDiagram({ overlap }: { overlap: number }) {
    const pct = overlap / 100;
    const overlapOpacity = 0.2 + pct * 0.5;
    return (
        <svg viewBox="0 0 56 40" width="56" height="40">
            <circle cx="19" cy="20" r="16" fill="rgba(196,216,232,0.08)" stroke="#C4D8E8" strokeWidth="1" />
            <circle cx="37" cy="20" r="16" fill="rgba(196,216,232,0.08)" stroke="#C4D8E8" strokeWidth="1" />
            <path
                d="M 28,6.1 A 16,16 0 0,1 28,33.9 A 16,16 0 0,1 28,6.1 Z"
                fill={`rgba(196,216,232,${overlapOpacity})`}
            />
        </svg>
    );
}

export default function BrandMatches() {
    return (
        <div className="h-screen bg-guillotine-bg text-guillotine-text flex flex-col overflow-hidden px-16 py-10 gap-8">

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex-shrink-0"
            >
                <p className="text-guillotine-text-secondary text-xs uppercase tracking-widest mb-1">Co-production matching</p>
                <h1 className="font-display text-4xl text-guillotine-text">
                    Top filmmaker matches for{' '}
                    <span className="text-guillotine-accent">Squarespace</span>
                </h1>
                <p className="text-guillotine-text-secondary text-sm mt-2">
                    Ranked by audience overlap · Target: creative entrepreneurs 25–40, urban, $80K+ HHI
                </p>
            </motion.div>

            {/* Filmmaker cards — 3 columns */}
            <motion.div
                className="grid grid-cols-3 gap-6 flex-1 min-h-0"
                variants={container}
                initial="hidden"
                animate="visible"
            >
                {filmmakers.map((f) => (
                    <motion.div
                        key={f.name}
                        className="rounded-2xl flex flex-col overflow-hidden relative"
                        style={{
                            backgroundColor: '#111111',
                            border: f.isTop
                                ? '1px solid rgba(196,216,232,0.6)'
                                : '1px solid #1C1C1C',
                            boxShadow: f.isTop
                                ? '0 0 32px rgba(196,216,232,0.1)'
                                : undefined,
                        }}
                        variants={card}
                    >
                        {f.isTop && (
                            <div
                                className="absolute top-4 right-4 px-2.5 py-1 rounded-full text-xs font-medium"
                                style={{
                                    backgroundColor: 'rgba(196,216,232,0.15)',
                                    color: '#C4D8E8',
                                    border: '1px solid rgba(196,216,232,0.4)',
                                }}
                            >
                                Top match
                            </div>
                        )}

                        {/* Avatar band */}
                        <div
                            className="h-32 flex items-end px-6 pb-4 flex-shrink-0"
                            style={{ background: f.gradient }}
                        >
                            <div>
                                <p className="font-display text-2xl text-guillotine-text">{f.name}</p>
                                <p className="text-guillotine-text-secondary text-xs mt-0.5">{f.description}</p>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="flex flex-col gap-5 p-6 flex-1">
                            {/* Overlap row */}
                            <div className="flex items-center gap-4">
                                <VennDiagram overlap={f.overlap} />
                                <div>
                                    <p className="font-display text-4xl text-guillotine-text">{f.overlap}%</p>
                                    <p className="text-guillotine-text-secondary text-xs">audience overlap</p>
                                </div>
                            </div>

                            {/* Audience tags */}
                            <div className="flex flex-wrap gap-2">
                                {f.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="px-2.5 py-1 rounded-full text-xs text-guillotine-text-secondary"
                                        style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            {/* Metrics */}
                            <div className="grid grid-cols-2 gap-3 mt-auto">
                                <div className="rounded-xl p-3" style={{ backgroundColor: '#0D0D0D' }}>
                                    <p className="text-guillotine-text-secondary text-xs mb-1">Predicted engagement</p>
                                    <p className="text-guillotine-accent font-display text-xl">{f.engagement}/10</p>
                                </div>
                                <div className="rounded-xl p-3" style={{ backgroundColor: '#0D0D0D' }}>
                                    <p className="text-guillotine-text-secondary text-xs mb-1">Suggested co-pro budget</p>
                                    <p className="text-guillotine-text font-medium text-sm">{f.budget}</p>
                                </div>
                            </div>

                            {/* CTA */}
                            <button
                                className="w-full py-3 rounded-xl text-sm font-medium text-left px-4 flex items-center justify-between"
                                style={{
                                    backgroundColor: f.isTop ? 'rgba(196,216,232,0.1)' : '#1A1A1A',
                                    border: f.isTop ? '1px solid rgba(196,216,232,0.3)' : '1px solid #2A2A2A',
                                    color: f.isTop ? '#C4D8E8' : '#8A8578',
                                }}
                            >
                                <span>Match initiated</span>
                                <span>→</span>
                            </button>
                        </div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
}
