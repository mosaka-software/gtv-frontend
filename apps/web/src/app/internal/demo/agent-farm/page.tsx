'use client';

import { motion } from 'framer-motion';
import { agents } from '@/data/demo/agents';

export default function AgentFarm() {
    return (
        <div className="h-screen bg-guillotine-bg text-guillotine-text flex flex-col overflow-hidden px-16 py-10 gap-8">

            {/* Header */}
            <motion.div
                className="flex-shrink-0"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <p className="text-guillotine-text-secondary text-xs uppercase tracking-widest mb-1">Simulation layer</p>
                <h1 className="font-display text-4xl text-guillotine-text">
                    Synthetic audience signal —{' '}
                    <span className="text-guillotine-accent">20 of ~10,000</span>{' '}
                    agents active
                </h1>
                <p className="text-guillotine-text-secondary text-sm mt-2">
                    Trained on demographic and psychographic profiles modeled from real audiences.
                    Each agent previews content, reacts, and retrains against reality as live signal arrives.
                </p>
            </motion.div>

            {/* Agent grid — 5 columns × 4 rows */}
            <div className="grid grid-cols-5 gap-4 flex-1 min-h-0">
                {agents.map((agent, i) => (
                    <motion.div
                        key={agent.id}
                        className="rounded-xl flex flex-col"
                        style={{
                            backgroundColor: '#111111',
                            border: '1px solid #1C1C1C',
                        }}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.35, delay: i * 0.04, ease: 'easeOut' }}
                    >
                        {/* Avatar */}
                        <div
                            className="h-16 flex items-center justify-center flex-shrink-0 relative overflow-hidden rounded-t-xl"
                            style={{
                                background: `radial-gradient(circle at 50% 60%, ${agent.avatarColor} 0%, #000 100%)`,
                            }}
                        >
                            {/* Silhouette */}
                            <svg viewBox="0 0 40 40" width="40" height="40">
                                <circle cx="20" cy="14" r="7" fill="rgba(240,236,229,0.25)" />
                                <path
                                    d="M 6,36 Q 6,24 20,24 Q 34,24 34,36"
                                    fill="rgba(240,236,229,0.25)"
                                />
                            </svg>
                            {agent.pulsing && (
                                <motion.div
                                    className="absolute inset-0"
                                    style={{ backgroundColor: 'rgba(196,216,232,0.06)' }}
                                    animate={{ opacity: [0, 1, 0] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 }}
                                />
                            )}
                        </div>

                        {/* Tags + score */}
                        <div className="flex flex-col gap-1.5 p-3 pb-4 flex-1">
                            <div className="flex flex-wrap gap-1">
                                {[agent.age, agent.city, agent.taste, agent.income].map((tag) => (
                                    <span
                                        key={tag}
                                        className="px-1.5 py-0.5 rounded text-guillotine-text-secondary"
                                        style={{
                                            fontSize: '9px',
                                            backgroundColor: '#1A1A1A',
                                            border: '1px solid #2A2A2A',
                                            lineHeight: '1.4',
                                        }}
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <div
                                className="mt-auto pt-2 flex items-center justify-between"
                                style={{ borderTop: '1px solid #1C1C1C' }}
                            >
                                <span style={{ fontSize: '9px', color: '#8A8578' }}>Score</span>
                                <span
                                    className="font-display"
                                    style={{
                                        fontSize: '13px',
                                        color: agent.score >= 9 ? '#a8d8a0' : agent.score >= 8 ? '#C4D8E8' : '#8A8578',
                                    }}
                                >
                                    {agent.score.toFixed(1)}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Footer note */}
            <motion.div
                className="flex-shrink-0 flex items-center justify-between"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 1 }}
            >
                <p className="text-guillotine-text-secondary text-xs">
                    Agent profiles update continuously as real audience signal arrives and models retrain.
                </p>
                <div className="flex items-center gap-2">
                    <motion.div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: '#a8d8a0' }}
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                    <span className="text-guillotine-text-secondary text-xs">9,980 agents training in background</span>
                </div>
            </motion.div>
        </div>
    );
}
