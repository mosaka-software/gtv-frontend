'use client';

import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';

const GEO_URL = '/countries-110m.json';

// ── DATA ────────────────────────────────────────────────────────

const PLATFORMS = [
    { id: 'youtube',   label: 'YouTube',   share: 0.40, color: '#C4D8E8' },
    { id: 'tiktok',    label: 'TikTok',    share: 0.25, color: '#7a8a9a' },
    { id: 'instagram', label: 'Instagram', share: 0.20, color: '#5a6a7a' },
    { id: 'vimeo',     label: 'Vimeo',     share: 0.10, color: '#3a4a5a' },
    { id: 'other',     label: 'Other',     share: 0.05, color: '#252525' },
];

const SHARE_TIMESTAMPS = [2,1,0,0,1,2,4,8,15,22,30,38,45,52,65,72,60,48,40,52,68,75,58,25];
const MAX_SHARES = Math.max(...SHARE_TIMESTAMPS);

const GEO_CITIES = [
    { name: 'New York',    pct: 18, coords: [-74.006,   40.713]  as [number, number] },
    { name: 'Los Angeles', pct: 14, coords: [-118.244,  34.052]  as [number, number] },
    { name: 'Atlanta',     pct: 9,  coords: [-84.388,   33.749]  as [number, number] },
    { name: 'London',      pct: 8,  coords: [-0.128,    51.507]  as [number, number] },
    { name: 'Toronto',     pct: 6,  coords: [-79.383,   43.653]  as [number, number] },
    { name: 'Lagos',       pct: 4,  coords: [3.379,     6.524]   as [number, number] },
    { name: 'Tokyo',       pct: 3,  coords: [139.692,   35.690]  as [number, number] },
    { name: 'Seoul',       pct: 2,  coords: [126.978,   37.566]  as [number, number] },
    { name: 'Berlin',      pct: 2,  coords: [13.405,    52.520]  as [number, number] },
    { name: 'Other',       pct: 34, coords: null },
];

// ── HELPERS ─────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
    return (
        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#8A8578' }}>{label}</p>
    );
}

function SectionTitle({ super: sup, title }: { super: string; title: string }) {
    return (
        <div className="mb-8">
            <SectionLabel label={sup} />
            <h2 className="font-display text-3xl text-guillotine-text">{title}</h2>
        </div>
    );
}

// ── GAUGE ────────────────────────────────────────────────────────

function Gauge({ score, size = 90, delay = 0 }: { score: number; size?: number; delay?: number }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const r = 34, cx = 44, cy = 44;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - score / 100);
    return (
        <svg ref={ref} viewBox="0 0 88 88" width={size} height={size}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1A1A1A" strokeWidth="6" />
            <g transform={`rotate(-90, ${cx}, ${cy})`}>
                <motion.circle
                    cx={cx} cy={cy} r={r}
                    fill="none" stroke="#C4D8E8" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={{ strokeDashoffset: inView ? dashOffset : circ }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay }}
                />
            </g>
            <text x={cx} y={cy + 5} textAnchor="middle" fill="#F0ECE5" fontSize="16" fontWeight="600">{score}</text>
        </svg>
    );
}

// ── INTELLIGENCE CARDS ───────────────────────────────────────────

function GaugeCard({ score, title, sub, delay = 0 }: { score: number; title: string; sub: string; delay?: number }) {
    return (
        <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            <p className="font-medium text-guillotine-text mb-4">{title}</p>
            <div className="flex items-center gap-4">
                <Gauge score={score} delay={delay} />
                <p className="text-sm leading-relaxed" style={{ color: '#b8b4ad' }}>{sub}</p>
            </div>
        </div>
    );
}

function ViewShareCard() {
    return (
        <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            <p className="font-medium text-guillotine-text mb-3">Adjusted View Share</p>
            <p className="font-display text-6xl" style={{ color: '#C4D8E8' }}>1.4×</p>
            <p className="text-sm mt-1" style={{ color: '#8A8578' }}>efficiency vs benchmark</p>
            <p className="text-sm leading-relaxed mt-3" style={{ color: '#b8b4ad' }}>
                Your viewers are{' '}
                <span style={{ color: '#F0ECE5', fontWeight: 600 }}>40% more valuable</span>
                {' '}than the median indie creator — higher completion, share, and willingness-to-pay.
            </p>
        </div>
    );
}

function SentimentCard() {
    const themes = [
        { label: 'Hereditary comparisons', pct: 23 },
        { label: 'Praise for cinematography', pct: 19 },
        { label: 'Demand for sequel', pct: 14 },
        { label: 'Confusion about ending', pct: 8 },
    ];
    return (
        <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            <p className="font-medium text-guillotine-text mb-4">Sentiment Themes</p>
            <div className="flex flex-col gap-3">
                {themes.map(t => (
                    <div key={t.label} className="flex items-center gap-3">
                        <span className="text-sm flex-1" style={{ color: '#b8b4ad' }}>{t.label}</span>
                        <div className="w-20 rounded-full h-1.5" style={{ backgroundColor: '#1A1A1A' }}>
                            <div className="h-1.5 rounded-full" style={{ width: `${(t.pct / 25) * 100}%`, backgroundColor: '#C4D8E8' }} />
                        </div>
                        <span className="text-xs w-7 text-right" style={{ color: '#C4D8E8' }}>{t.pct}%</span>
                    </div>
                ))}
            </div>
            <button className="text-xs mt-4" style={{ color: '#C4D8E8' }}>View all 47 themes →</button>
        </div>
    );
}

function DemandForecastCard() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const data = [20,22,28,35,42,50,60,72,85,98,115,138,160,185,210,240];
    const max = Math.max(...data);
    const W = 200, H = 55;
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * W},${H - (v / max) * (H - 4)}`).join(' ');
    return (
        <div ref={ref} className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            <p className="font-medium text-guillotine-text mb-1">Demand-Curve Forecast</p>
            <p className="text-sm mb-4" style={{ color: '#C4D8E8' }}>Predicted +340% reach growth · 90 days</p>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: '55px' }} preserveAspectRatio="none">
                <defs>
                    <linearGradient id="dcFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C4D8E8" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#C4D8E8" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <polygon points={`0,${H} ${pts} ${W},${H}`} fill="url(#dcFill)" />
                <motion.polyline
                    points={pts} fill="none" stroke="#C4D8E8" strokeWidth="1.5"
                    strokeLinecap="round" strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: inView ? 1 : 0 }}
                    transition={{ duration: 1.4, ease: 'easeInOut', delay: 0.3 }}
                />
            </svg>
            <div className="flex justify-between mt-1">
                <span className="text-xs" style={{ color: '#8A8578' }}>Today</span>
                <span className="text-xs" style={{ color: '#8A8578' }}>+90 days</span>
            </div>
        </div>
    );
}

function InsightCard() {
    const [revealed, setRevealed] = useState(false);
    return (
        <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            <p className="font-medium text-guillotine-text mb-1">What you don&apos;t realize is working</p>
            <p className="text-xs mb-5" style={{ color: '#8A8578' }}>Dory-identified pattern</p>
            {!revealed ? (
                <button
                    onClick={() => setRevealed(true)}
                    className="w-full py-3 px-4 rounded-xl text-sm font-medium"
                    style={{ backgroundColor: 'rgba(196,216,232,0.08)', border: '1px solid rgba(196,216,232,0.25)', color: '#C4D8E8' }}
                >
                    🎰&nbsp; Reveal insight
                </button>
            ) : (
                <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-sm leading-relaxed"
                    style={{ color: '#b8b4ad' }}
                >
                    Your audience shares{' '}
                    <span style={{ color: '#F0ECE5', fontWeight: 600 }}>8× more</span>{' '}
                    when you use vertical aspect ratio with handheld camera. You&apos;ve done this 3 times. Do it more.
                </motion.p>
            )}
        </div>
    );
}

// ── AI CTA BAR ───────────────────────────────────────────────────

function AICTABar() {
    const [open, setOpen] = useState<string | null>(null);
    const [searching, setSearching] = useState(false);
    const [searchDone, setSearchDone] = useState(false);

    function toggle(id: string) { setOpen(p => p === id ? null : id); }

    function runSearch() {
        setSearching(true);
        setTimeout(() => { setSearching(false); setSearchDone(true); }, 3000);
    }

    const btnStyle = (id: string) => ({
        backgroundColor: open === id ? 'rgba(196,216,232,0.14)' : 'rgba(196,216,232,0.07)',
        border: '1px solid rgba(196,216,232,0.25)',
        color: '#C4D8E8',
    });

    const dropCard = { backgroundColor: '#0e0e0e', border: '1px solid #2A2A2A', borderRadius: '12px', padding: '16px', marginTop: '12px' };

    return (
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#0a0a0a', border: '1px solid #1C1C1C' }}>
            <div className="grid grid-cols-3" style={{ borderBottom: open ? '1px solid #1C1C1C' : undefined }}>
                {(['suggestions','copro','search'] as const).map((id, i) => (
                    <div key={id} className="p-5" style={{ borderRight: i < 2 ? '1px solid #1C1C1C' : undefined }}>
                        <button
                            onClick={() => toggle(id)}
                            className="w-full py-3 px-4 rounded-xl text-sm font-medium"
                            style={btnStyle(id)}
                        >
                            {id === 'suggestions' ? 'Generate improvement suggestions'
                             : id === 'copro'       ? 'Generate co-pro proposal'
                                                    : 'Run agent search'}
                        </button>

                        {open === 'suggestions' && id === 'suggestions' && (
                            <motion.div style={dropCard} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                                {[
                                    'Add a 3-second cold-open before the title card — drop-off peaks at 0:04.',
                                    'Sequel tease at 7:20 would convert the 14% of viewers demanding continuation.',
                                    'Upload a vertical cut — horizontal content gets 8× fewer shares on Reels/TikTok.',
                                    'NYC audience skews 18–24; campus-targeted amplification could double organic reach.',
                                ].map((s, j) => (
                                    <div key={j} className="flex gap-3 mb-3 last:mb-0">
                                        <span className="text-xs mt-0.5 flex-shrink-0" style={{ color: '#C4D8E8' }}>{j + 1}.</span>
                                        <p className="text-xs leading-relaxed" style={{ color: '#b8b4ad' }}>{s}</p>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {open === 'copro' && id === 'copro' && (
                            <motion.div style={dropCard} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                                <p className="text-xs mb-3" style={{ color: '#8A8578' }}>Select brand</p>
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    {['Squarespace','Mailchimp','Patagonia','TikTok','A24','Apple TV+'].map(b => (
                                        <button key={b} className="py-2 px-3 rounded-lg text-xs text-left" style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#b8b4ad' }}>{b}</button>
                                    ))}
                                </div>
                                <button className="w-full py-2.5 rounded-xl text-sm font-medium" style={{ backgroundColor: 'rgba(196,216,232,0.08)', border: '1px solid rgba(196,216,232,0.25)', color: '#C4D8E8' }}>
                                    Generate proposal →
                                </button>
                            </motion.div>
                        )}

                        {open === 'search' && id === 'search' && (
                            <motion.div style={dropCard} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                                <p className="text-xs mb-3" style={{ color: '#8A8578' }}>Search type</p>
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    {['Studios','Investors','Brands','Distributors'].map(t => (
                                        <button key={t} className="py-2 px-3 rounded-lg text-xs" style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', color: '#b8b4ad' }}>{t}</button>
                                    ))}
                                </div>
                                <button
                                    onClick={runSearch} disabled={searching}
                                    className="w-full py-2.5 rounded-xl text-sm font-medium"
                                    style={{ backgroundColor: 'rgba(196,216,232,0.08)', border: '1px solid rgba(196,216,232,0.25)', color: '#C4D8E8', opacity: searching ? 0.7 : 1 }}
                                >
                                    {searching ? 'Agents searching…' : searchDone ? 'Results ready ↗' : 'Search the web'}
                                </button>
                                {searching && (
                                    <div className="flex gap-1.5 justify-center mt-3">
                                        {[0,1,2].map(i => (
                                            <motion.div key={i} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#C4D8E8' }}
                                                animate={{ opacity: [0.3,1,0.3] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.27 }} />
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── SHARING TIMESTAMPS ───────────────────────────────────────────

function SharingTimestamps() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const peak = SHARE_TIMESTAMPS.indexOf(MAX_SHARES);
    const fmt = (h: number) => h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;

    return (
        <div ref={ref} className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            <div className="flex items-start justify-between mb-5">
                <div>
                    <p className="font-medium text-guillotine-text">Peak sharing times</p>
                    <p className="text-sm mt-0.5" style={{ color: '#8A8578' }}>When your audience shares · last 24h (EST)</p>
                </div>
                <div className="text-right">
                    <p className="text-xs" style={{ color: '#8A8578' }}>Peak</p>
                    <p className="font-display text-xl" style={{ color: '#C4D8E8' }}>{fmt(peak)}</p>
                </div>
            </div>
            <div className="flex items-end gap-px h-20">
                {SHARE_TIMESTAMPS.map((val, i) => (
                    <motion.div
                        key={i}
                        className="flex-1 rounded-sm"
                        style={{
                            backgroundColor: i === peak ? '#C4D8E8'
                                : Math.abs(i - peak) === 1 ? 'rgba(196,216,232,0.55)'
                                : val > MAX_SHARES * 0.5 ? 'rgba(196,216,232,0.3)'
                                : 'rgba(196,216,232,0.14)',
                            minHeight: '2px',
                        }}
                        initial={{ height: 0 }}
                        animate={{ height: inView ? `${(val / MAX_SHARES) * 100}%` : 0 }}
                        transition={{ duration: 0.4, delay: inView ? i * 0.025 : 0, ease: 'easeOut' }}
                    />
                ))}
            </div>
            <div className="flex justify-between mt-2">
                {['12 AM','6 AM','12 PM','6 PM','11 PM'].map(t => (
                    <span key={t} className="text-xs" style={{ color: '#8A8578' }}>{t}</span>
                ))}
            </div>
        </div>
    );
}

// ── WORLD MAP ────────────────────────────────────────────────────

function WorldMap() {
    const cities = GEO_CITIES.filter(c => c.coords !== null) as Array<
        { name: string; pct: number; coords: [number, number] }
    >;

    return (
        <div className="rounded-2xl p-6 flex gap-8" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
            {/* Real world map */}
            <div
                className="flex-1 rounded-xl overflow-hidden"
                style={{ backgroundColor: '#080808', height: '280px' }}
            >
                <ComposableMap
                    projectionConfig={{ rotate: [-10, 0, 0], scale: 147 }}
                    width={800}
                    height={400}
                    style={{ width: '100%', height: '100%', display: 'block' }}
                >
                    <Geographies geography={GEO_URL}>
                        {({ geographies }) =>
                            geographies.map(geo => (
                                <Geography
                                    key={geo.rsmKey}
                                    geography={geo}
                                    fill="#1C1C1C"
                                    stroke="#2e2e2e"
                                    strokeWidth={0.5}
                                    style={{
                                        default:  { outline: 'none' },
                                        hover:    { outline: 'none', fill: '#1C1C1C' },
                                        pressed:  { outline: 'none' },
                                    }}
                                />
                            ))
                        }
                    </Geographies>

                    {cities.map((city, i) => {
                        const dotR = city.pct >= 14 ? 5 : city.pct >= 8 ? 4 : city.pct >= 4 ? 3.5 : 2.5;
                        return (
                            <Marker key={city.name} coordinates={city.coords}>
                                {/* Pulsing ring */}
                                <motion.circle
                                    r={dotR + 4}
                                    fill="rgba(196,216,232,0.08)"
                                    stroke="rgba(196,216,232,0.35)"
                                    strokeWidth={1}
                                    animate={{ r: [dotR + 4, dotR + 9, dotR + 4], opacity: [0.6, 0, 0.6] }}
                                    transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.35 }}
                                />
                                {/* Core dot */}
                                <circle r={dotR} fill="#C4D8E8" />
                                {/* Label for top cities */}
                                {city.pct >= 6 && (
                                    <text
                                        y={-(dotR + 5)}
                                        textAnchor="middle"
                                        style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '7px',
                                            fill: '#b8b4ad',
                                            pointerEvents: 'none',
                                        }}
                                    >
                                        {city.name}
                                    </text>
                                )}
                            </Marker>
                        );
                    })}
                </ComposableMap>
            </div>

            {/* City list */}
            <div className="w-48 flex flex-col justify-center gap-2.5 flex-shrink-0">
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: '#8A8578' }}>
                    Audience geography
                </p>
                {GEO_CITIES.map(c => (
                    <div key={c.name} className="flex items-center gap-2">
                        <span className="text-sm flex-1" style={{ color: '#b8b4ad' }}>{c.name}</span>
                        <div className="w-16 rounded-full h-1" style={{ backgroundColor: '#1A1A1A' }}>
                            <div
                                className="h-1 rounded-full"
                                style={{
                                    width: `${c.name === 'Other' ? 100 : (c.pct / 18) * 100}%`,
                                    backgroundColor: c.name === 'Other' ? '#2A2A2A' : '#C4D8E8',
                                }}
                            />
                        </div>
                        <span className="text-xs w-7 text-right"
                            style={{ color: c.name === 'Other' ? '#8A8578' : '#F0ECE5' }}>
                            {c.pct}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── PLATFORM DONUT WHEEL ─────────────────────────────────────────

function PlatformWheel() {
    const r = 68, cx = 80, cy = 80;
    const circ = 2 * Math.PI * r;

    let cumDeg = -90;
    const segments = PLATFORMS.map(p => {
        const dashLength = circ * p.share - 4;
        const rotation = cumDeg;
        cumDeg += p.share * 360;
        return { ...p, dashLength, rotation };
    });

    return (
        <div className="flex items-center gap-10">
            <motion.svg viewBox="0 0 160 160" width="160" height="160"
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}>
                {segments.map(s => (
                    <circle key={s.id}
                        cx={cx} cy={cy} r={r}
                        fill="none" stroke={s.color}
                        strokeWidth={s.id === 'youtube' ? 22 : 15}
                        strokeDasharray={`${s.dashLength} ${circ}`}
                        transform={`rotate(${s.rotation}, ${cx}, ${cy})`}
                    />
                ))}
                <circle cx={cx} cy={cy} r={38} fill="#000" />
                <text x={cx} y={cy - 5} textAnchor="middle" fill="#C4D8E8" fontSize="9"
                    fontFamily="Inter,sans-serif" letterSpacing="2">DORY</text>
                <text x={cx} y={cy + 10} textAnchor="middle" fill="#8A8578" fontSize="7"
                    fontFamily="Inter,sans-serif">intelligence</text>
            </motion.svg>

            <div className="flex flex-col gap-3">
                {PLATFORMS.filter(p => p.id !== 'other').map(p => (
                    <button key={p.id}
                        onClick={() => document.getElementById(p.id)?.scrollIntoView({ behavior: 'smooth' })}
                        className="flex items-center gap-3 text-left">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                        <span className="text-sm" style={{ color: '#b8b4ad' }}>{p.label}</span>
                        <span className="text-xs" style={{ color: '#8A8578' }}>{Math.round(p.share * 100)}%</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

// ── PLATFORM SECTIONS ────────────────────────────────────────────

function YouTubeSection() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    return (
        <section id="youtube" ref={ref}>
            <SectionTitle super="Platform analytics" title="YouTube" />
            <div className="grid grid-cols-3 gap-5 mb-5">
                {[
                    { label: 'Total watch time', value: '28,400', unit: 'minutes', delta: '+12% vs 28d avg' },
                    { label: 'Avg view duration', value: '5:58', unit: 'of 7:42', delta: '+8% vs 28d avg' },
                    { label: 'Impressions CTR', value: '12.4%', unit: 'click-through rate', delta: '+3.1pp vs 28d avg' },
                ].map(m => (
                    <div key={m.label} className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                        <p className="text-xs mb-2" style={{ color: '#8A8578' }}>{m.label}</p>
                        <p className="font-display text-4xl text-guillotine-text">{m.value}</p>
                        <p className="text-xs mt-1" style={{ color: '#8A8578' }}>{m.unit}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#a8d8a0' }}>{m.delta}</p>
                    </div>
                ))}
            </div>

            {/* Retention curve */}
            <div className="rounded-2xl p-6 mb-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                <div className="flex justify-between mb-4">
                    <div>
                        <p className="font-medium text-guillotine-text">Watch-time retention</p>
                        <p className="text-sm mt-0.5" style={{ color: '#8A8578' }}>78% avg — vs 55% platform benchmark</p>
                    </div>
                    <span className="font-display text-3xl" style={{ color: '#C4D8E8' }}>78%</span>
                </div>
                <svg viewBox="0 0 500 70" className="w-full" style={{ height: '70px' }} preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="ytFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#C4D8E8" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#C4D8E8" stopOpacity="0.02" />
                        </linearGradient>
                    </defs>
                    {/* Benchmark dashed line at 55% = y:31.5 in [0,70] scale */}
                    <line x1="0" y1="31" x2="500" y2="31" stroke="#2A2A2A" strokeWidth="1" strokeDasharray="6 4" />
                    <text x="4" y="28" fill="#8A8578" fontSize="8" fontFamily="Inter,sans-serif">55% benchmark</text>
                    <path d="M 0,3 C 60,4 120,14 200,17 S 330,19 400,18.5 S 470,19.5 500,19.5 L 500,70 L 0,70 Z" fill="url(#ytFill)" />
                    <motion.path
                        d="M 0,3 C 60,4 120,14 200,17 S 330,19 400,18.5 S 470,19.5 500,19.5"
                        fill="none" stroke="#C4D8E8" strokeWidth="1.5" strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: inView ? 1 : 0 }}
                        transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.2 }}
                    />
                </svg>
                <div className="flex justify-between mt-1">
                    <span className="text-xs" style={{ color: '#8A8578' }}>0:00</span>
                    <span className="text-xs" style={{ color: '#8A8578' }}>7:42</span>
                </div>
            </div>

            {/* Traffic sources */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                <p className="font-medium text-guillotine-text mb-4">Traffic sources</p>
                <div className="grid grid-cols-4 gap-5">
                    {[
                        { source: 'YouTube search', pct: 34 },
                        { source: 'Suggested videos', pct: 28 },
                        { source: 'External (Dory)', pct: 18 },
                        { source: 'Browse features', pct: 12 },
                    ].map(s => (
                        <div key={s.source}>
                            <div className="flex justify-between mb-2">
                                <span className="text-xs" style={{ color: '#b8b4ad' }}>{s.source}</span>
                                <span className="text-xs font-medium" style={{ color: '#C4D8E8' }}>{s.pct}%</span>
                            </div>
                            <div className="rounded-full h-1.5" style={{ backgroundColor: '#1A1A1A' }}>
                                <motion.div className="h-1.5 rounded-full" style={{ backgroundColor: '#C4D8E8' }}
                                    initial={{ width: 0 }}
                                    animate={{ width: inView ? `${s.pct}%` : 0 }}
                                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function TikTokSection() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    return (
        <section id="tiktok" ref={ref}>
            <SectionTitle super="Platform analytics" title="TikTok" />
            <div className="grid grid-cols-4 gap-5 mb-5">
                {[
                    { label: 'Views', value: '84.2K', delta: '+22%' },
                    { label: 'Completion rate', value: '64%', delta: '+9pp' },
                    { label: 'Engagement rate', value: '8.3%', delta: '+2.1pp' },
                    { label: 'New followers', value: '+1,240', delta: '+68%' },
                ].map(m => (
                    <div key={m.label} className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                        <p className="text-xs mb-2" style={{ color: '#8A8578' }}>{m.label}</p>
                        <p className="font-display text-3xl text-guillotine-text">{m.value}</p>
                        <p className="text-xs mt-1" style={{ color: '#a8d8a0' }}>{m.delta}</p>
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-5">
                <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                    <p className="font-medium text-guillotine-text mb-4">Top sharing locations</p>
                    {[{ city:'New York',pct:22},{city:'Atlanta',pct:16},{city:'Los Angeles',pct:14},{city:'Chicago',pct:9},{city:'Houston',pct:7}].map(c => (
                        <div key={c.city} className="flex items-center gap-3 mb-3 last:mb-0">
                            <span className="text-sm flex-1" style={{ color: '#b8b4ad' }}>{c.city}</span>
                            <div className="w-24 rounded-full h-1.5" style={{ backgroundColor: '#1A1A1A' }}>
                                <motion.div className="h-1.5 rounded-full" style={{ backgroundColor: '#7a8a9a' }}
                                    initial={{ width: 0 }}
                                    animate={{ width: inView ? `${(c.pct / 22) * 100}%` : 0 }}
                                    transition={{ duration: 0.7, ease: 'easeOut' }} />
                            </div>
                            <span className="text-xs w-7 text-right" style={{ color: '#F0ECE5' }}>{c.pct}%</span>
                        </div>
                    ))}
                </div>
                <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                    <p className="font-medium text-guillotine-text mb-4">Engagement vs benchmark</p>
                    <div className="flex items-end gap-6 h-36">
                        {[{label:'Your rate',val:8.3,color:'#C4D8E8'},{label:'Platform avg',val:4.2,color:'#2A2A2A'},{label:'Top creators',val:12.0,color:'#3a4a5a'}].map(b => (
                            <div key={b.label} className="flex flex-col items-center gap-2 flex-1">
                                <span className="font-display text-xl" style={{ color: b.color }}>{b.val}%</span>
                                <motion.div className="w-full rounded-t" style={{ backgroundColor: b.color }}
                                    initial={{ height: 0 }}
                                    animate={{ height: inView ? `${(b.val / 12) * 100}%` : 0 }}
                                    transition={{ duration: 0.7, ease: 'easeOut' }} />
                                <span className="text-xs text-center" style={{ color: '#8A8578' }}>{b.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

function InstagramSection() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    return (
        <section id="instagram" ref={ref}>
            <SectionTitle super="Platform analytics" title="Instagram" />
            <div className="grid grid-cols-3 gap-5 mb-5">
                {[{label:'Reach',value:'52.4K',delta:'+18%'},{label:'Impressions',value:'128K',delta:'+24%'},{label:'Engagement rate',value:'5.8%',delta:'+1.2pp'}].map(m => (
                    <div key={m.label} className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                        <p className="text-xs mb-2" style={{ color: '#8A8578' }}>{m.label}</p>
                        <p className="font-display text-4xl text-guillotine-text">{m.value}</p>
                        <p className="text-xs mt-1" style={{ color: '#a8d8a0' }}>{m.delta}</p>
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-3 gap-5">
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                    <p className="text-xs mb-3" style={{ color: '#8A8578' }}>Top locations</p>
                    {['New York — 21%','Los Angeles — 17%','Atlanta — 11%','London — 9%'].map(l => (
                        <p key={l} className="text-sm mb-1.5" style={{ color: '#b8b4ad' }}>{l}</p>
                    ))}
                </div>
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                    <p className="text-xs mb-3" style={{ color: '#8A8578' }}>Age breakdown</p>
                    {[{age:'18–24',pct:38},{age:'25–34',pct:34},{age:'35–44',pct:18},{age:'45+',pct:10}].map(a => (
                        <div key={a.age} className="flex items-center gap-3 mb-2.5 last:mb-0">
                            <span className="text-xs w-10" style={{ color: '#b8b4ad' }}>{a.age}</span>
                            <div className="flex-1 rounded-full h-1" style={{ backgroundColor: '#1A1A1A' }}>
                                <motion.div className="h-1 rounded-full" style={{ backgroundColor: '#5a6a7a' }}
                                    initial={{ width: 0 }}
                                    animate={{ width: inView ? `${a.pct}%` : 0 }}
                                    transition={{ duration: 0.7, ease: 'easeOut' }} />
                            </div>
                            <span className="text-xs w-7 text-right" style={{ color: '#F0ECE5' }}>{a.pct}%</span>
                        </div>
                    ))}
                </div>
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                    <p className="text-xs mb-3" style={{ color: '#8A8578' }}>Gender split</p>
                    <div className="flex items-end gap-4 h-24">
                        {[{label:'Women',pct:58,color:'#C4D8E8'},{label:'Men',pct:38,color:'#5a6a7a'},{label:'NB',pct:4,color:'#3a4a5a'}].map(g => (
                            <div key={g.label} className="flex flex-col items-center gap-1.5 flex-1">
                                <span className="text-xs font-medium" style={{ color: g.color }}>{g.pct}%</span>
                                <motion.div className="w-full rounded-t" style={{ backgroundColor: g.color }}
                                    initial={{ height: 0 }}
                                    animate={{ height: inView ? `${g.pct}%` : 0 }}
                                    transition={{ duration: 0.7, ease: 'easeOut' }} />
                                <span className="text-xs" style={{ color: '#8A8578' }}>{g.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

function VimeoSection() {
    return (
        <section id="vimeo">
            <SectionTitle super="Platform analytics" title="Vimeo" />
            <div className="grid grid-cols-3 gap-5">
                {[
                    { label: 'Total plays', value: '3,842', delta: '+8%', note: 'Embedded on 14 sites' },
                    { label: 'Finish rate', value: '86%', delta: '+5pp', note: 'Highest across all platforms' },
                    { label: 'Top embed source', value: 'Letterboxd', delta: '1,240 plays', note: 'film-critics.blog (820 plays)' },
                ].map(m => (
                    <div key={m.label} className="rounded-2xl p-5" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                        <p className="text-xs mb-2" style={{ color: '#8A8578' }}>{m.label}</p>
                        <p className="font-display text-4xl text-guillotine-text">{m.value}</p>
                        <p className="text-xs mt-1" style={{ color: '#a8d8a0' }}>{m.delta}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#8A8578' }}>{m.note}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

function CrossPlatformSection() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const lines = [
        { label: 'YouTube',   color: '#C4D8E8', d: 'M 0,3 C 60,4 120,14 200,17 S 330,19 400,18.5 S 470,19.5 500,19.5' },
        { label: 'TikTok',    color: '#7a8a9a', d: 'M 0,5 C 50,8 100,18 170,22 S 300,26 400,27 S 460,29 500,29' },
        { label: 'Instagram', color: '#5a6a7a', d: 'M 0,7 C 40,10 90,22 160,26 S 290,31 400,32 S 460,35 500,36' },
        { label: 'Vimeo',     color: '#3a4a5a', d: 'M 0,4 C 50,5 110,10 180,12 S 320,11 400,11 S 470,12 500,12' },
    ];
    return (
        <section id="cross-platform" ref={ref}>
            <SectionTitle super="Cross-platform intelligence" title="Retention comparison" />
            <div className="rounded-2xl p-6" style={{ backgroundColor: '#111', border: '1px solid #1C1C1C' }}>
                <p className="text-sm mb-5" style={{ color: '#8A8578' }}>
                    Same title — retention overlaid across platforms. Vimeo&apos;s cinephile audience finishes at the highest rate. TikTok drops earliest.
                </p>
                <svg viewBox="0 0 500 70" className="w-full" style={{ height: '90px' }} preserveAspectRatio="none">
                    {lines.map((l, i) => (
                        <motion.path key={l.label} d={l.d}
                            fill="none" stroke={l.color} strokeWidth="1.5" strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: inView ? 1 : 0 }}
                            transition={{ duration: 1.6, ease: 'easeInOut', delay: i * 0.2 }} />
                    ))}
                </svg>
                <div className="flex justify-between mt-1 mb-4">
                    <span className="text-xs" style={{ color: '#8A8578' }}>Start</span>
                    <span className="text-xs" style={{ color: '#8A8578' }}>End of content</span>
                </div>
                <div className="flex gap-8">
                    {lines.map(l => (
                        <div key={l.label} className="flex items-center gap-2">
                            <div className="w-8 h-0.5" style={{ backgroundColor: l.color }} />
                            <span className="text-xs" style={{ color: '#b8b4ad' }}>{l.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ── MAIN ─────────────────────────────────────────────────────────

export default function FilmmakerDashboard() {
    return (
        <div className="bg-guillotine-bg text-guillotine-text min-h-screen">

            {/* Sticky nav */}
            <div className="sticky top-0 z-10"
                style={{ backgroundColor: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #1C1C1C' }}>
                <div className="max-w-6xl mx-auto px-8 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #1a4a5a 0%, #0d2030 100%)' }}>
                            <span className="font-display text-sm" style={{ color: '#C4D8E8' }}>OD</span>
                        </div>
                        <div>
                            <span className="font-display text-base text-guillotine-text">ODawg</span>
                            <span className="text-xs ml-3" style={{ color: '#8A8578' }}>
                                OBSESSED OVER YOU · uploaded 2h 14m ago
                            </span>
                        </div>
                    </div>
                    <div className="flex gap-1">
                        {PLATFORMS.filter(p => p.id !== 'other').map(p => (
                            <button key={p.id}
                                onClick={() => document.getElementById(p.id)?.scrollIntoView({ behavior: 'smooth' })}
                                className="px-3 py-1.5 rounded-lg text-xs transition-all hover:bg-white/5"
                                style={{ color: '#8A8578' }}>
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Scrollable content */}
            <div className="max-w-6xl mx-auto px-8 py-12 flex flex-col gap-20">

                {/* Hero header + wheel */}
                <section>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#8A8578' }}>Dory · Filmmaker intelligence</p>
                            <h1 className="font-display text-6xl text-guillotine-text">ODawg</h1>
                            <p className="text-base mt-2" style={{ color: '#b8b4ad' }}>
                                1.2M YouTube subscribers · OBSESSED OVER YOU — short film, 7:42
                            </p>
                            <p className="text-sm mt-1" style={{ color: '#8A8578' }}>12,847 views · 4,287 shares in first 24h · Uploaded 2h 14m ago</p>
                        </div>
                        <PlatformWheel />
                    </div>
                </section>

                {/* Dory Intelligence */}
                <section>
                    <SectionTitle super="Dory intelligence" title="Predictive signals" />
                    <div className="grid grid-cols-3 gap-5">
                        <GaugeCard score={87} title="Brand-Audience Fit Score" sub="Top brand matches: Squarespace, Mailchimp, Patagonia" delay={0} />
                        <GaugeCard score={82} title="Funding-Readiness Score" sub="Ready for co-pro conversations — audience signal is bankable" delay={0.1} />
                        <ViewShareCard />
                        <SentimentCard />
                        <DemandForecastCard />
                        <InsightCard />
                    </div>
                </section>

                {/* AI CTA */}
                <section>
                    <SectionTitle super="AI actions" title="Generate · Propose · Search" />
                    <AICTABar />
                </section>

                {/* Audience intelligence */}
                <section>
                    <SectionTitle super="Audience intelligence" title="When and where" />
                    <div className="flex flex-col gap-5">
                        <SharingTimestamps />
                        <WorldMap />
                    </div>
                </section>

                <YouTubeSection />
                <TikTokSection />
                <InstagramSection />
                <VimeoSection />
                <CrossPlatformSection />

                <div className="h-8" />
            </div>
        </div>
    );
}
