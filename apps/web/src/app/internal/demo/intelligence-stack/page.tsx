'use client';

import { motion } from 'framer-motion';

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.3 } },
};

const layerVariants = {
    hidden: { opacity: 0, x: -24 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

function SparklineMotif() {
    return (
        <svg viewBox="0 0 120 40" width="120" height="40">
            <motion.polyline
                points="0,32 18,28 36,22 54,26 72,16 90,10 108,6 120,4"
                fill="none"
                stroke="#C4D8E8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.6 }}
            />
            {[
                { x: 0, y: 32 }, { x: 36, y: 22 }, { x: 72, y: 16 }, { x: 108, y: 6 },
            ].map((pt, i) => (
                <motion.circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="3"
                    fill="#C4D8E8"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 + i * 0.2, duration: 0.3 }}
                />
            ))}
        </svg>
    );
}

function GaugeMotif() {
    const r = 28;
    const circ = 2 * Math.PI * r;
    const fill87 = circ * 0.87;
    return (
        <svg viewBox="0 0 80 80" width="80" height="80">
            <circle cx="40" cy="40" r={r} fill="none" stroke="#1A1A1A" strokeWidth="5" />
            <motion.circle
                cx="40"
                cy="40"
                r={r}
                fill="none"
                stroke="#C4D8E8"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${fill87} ${circ}`}
                style={{ transformOrigin: '40px 40px', rotate: '-90deg' }}
                initial={{ strokeDasharray: `0 ${circ}` }}
                animate={{ strokeDasharray: `${fill87} ${circ}` }}
                transition={{ duration: 1.2, ease: 'easeOut', delay: 0.9 }}
            />
            <text
                x="40"
                y="44"
                textAnchor="middle"
                fill="#C4D8E8"
                fontSize="14"
                fontWeight="600"
            >
                87%
            </text>
        </svg>
    );
}

function VennMotif() {
    return (
        <svg viewBox="0 0 90 56" width="90" height="56">
            <circle cx="30" cy="28" r="22" fill="rgba(196,216,232,0.06)" stroke="#C4D8E8" strokeWidth="1" />
            <circle cx="60" cy="28" r="22" fill="rgba(196,216,232,0.06)" stroke="#C4D8E8" strokeWidth="1" />
            <motion.path
                d="M 45,8.6 A 22,22 0 0,1 45,47.4 A 22,22 0 0,1 45,8.6 Z"
                fill="rgba(196,216,232,0.28)"
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            />
        </svg>
    );
}

function AgentGridMotif() {
    const dots = Array.from({ length: 9 }, (_, i) => i);
    return (
        <div className="grid grid-cols-3 gap-1.5 w-fit">
            {dots.map((i) => (
                <motion.div
                    key={i}
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: '#C4D8E8' }}
                    animate={
                        i % 3 === 0
                            ? { opacity: [0.3, 1, 0.3] }
                            : { opacity: 0.25 + (i % 4) * 0.15 }
                    }
                    transition={
                        i % 3 === 0
                            ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }
                            : {}
                    }
                />
            ))}
        </div>
    );
}

const layers = [
    {
        num: '01',
        name: 'SIGNAL',
        description: 'Real audience behavior the moment a filmmaker uploads — watch time, drop-off, shares, willingness to pay.',
        motif: <SparklineMotif />,
    },
    {
        num: '02',
        name: 'PREDICTION',
        description: 'Success probability scored against historical patterns. What audiences respond to. What budgets pay off.',
        motif: <GaugeMotif />,
    },
    {
        num: '03',
        name: 'MATCHING',
        description: 'Filmmakers paired with the brands, co-producers, and investors whose audience signals most closely align.',
        motif: <VennMotif />,
    },
    {
        num: '04',
        name: 'SIMULATION',
        description: 'Synthetic agent farms fill the gap where live audience signal hasn\'t shown up yet — retrained against reality as it arrives.',
        motif: <AgentGridMotif />,
    },
];

export default function IntelligenceStack() {
    return (
        <div className="h-screen bg-guillotine-bg text-guillotine-text flex flex-col items-center justify-center overflow-hidden px-16 py-12 gap-0">

            {/* Title */}
            <motion.div
                className="w-full max-w-4xl mb-10 flex-shrink-0"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <p className="text-guillotine-text-secondary text-xs uppercase tracking-widest mb-2">Dory</p>
                <h1 className="font-display text-5xl text-guillotine-text">The Intelligence Stack</h1>
            </motion.div>

            {/* Layers */}
            <motion.div
                className="w-full max-w-4xl flex flex-col flex-1 min-h-0 justify-center gap-0"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {layers.map((layer, i) => (
                    <motion.div key={layer.num} variants={layerVariants}>
                        <div className="flex items-center gap-8 py-6">
                            {/* Number */}
                            <div className="w-16 flex-shrink-0">
                                <span
                                    className="font-display text-5xl"
                                    style={{ color: '#C4D8E8' }}
                                >
                                    {layer.num}
                                </span>
                            </div>

                            {/* Name + description */}
                            <div className="flex-1 min-w-0">
                                <p className="font-display text-3xl text-guillotine-text mb-1">{layer.name}</p>
                                <p className="text-guillotine-text-secondary text-sm leading-relaxed">{layer.description}</p>
                            </div>

                            {/* Visual motif */}
                            <div className="flex-shrink-0 w-32 flex items-center justify-center">
                                {layer.motif}
                            </div>
                        </div>
                        {i < layers.length - 1 && (
                            <div className="h-px w-full" style={{ backgroundColor: '#2A2A2A' }} />
                        )}
                    </motion.div>
                ))}
            </motion.div>

            {/* Footer sentence */}
            <motion.p
                className="w-full max-w-4xl mt-10 text-center text-guillotine-text-secondary text-sm leading-relaxed flex-shrink-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 1.6 }}
            >
                Signal informs prediction.&nbsp; Prediction enables matching.&nbsp; Matching surfaces capital.
                <br />
                <span className="text-guillotine-text">The system gets smarter with every upload.</span>
            </motion.p>
        </div>
    );
}
