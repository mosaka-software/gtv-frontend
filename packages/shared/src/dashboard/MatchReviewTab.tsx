'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    fundingAdminService,
    type FundingMatch,
    type FundingCorrectionPayload,
} from '../services/funding.service';

interface MatchReviewTabProps {
    password: string;
}

const REASONS = [
    'wrong_geo', 'wrong_stage', 'wrong_format', 'theme_miss', 'too_senior', 'too_junior',
    'amount_mismatch', 'deadline_too_soon', 'burden_not_worth', 'already_known',
    'quality_of_source', 'other',
];

const ATTR_LABEL: Record<string, string> = {
    s1_project_stage_precision: 'stage',
    s2_format_genre_fit: 'format',
    s3_amount_fit: 'amount',
    s4_community_focus_alignment: 'community',
    s5_theme_mission_alignment: 'theme',
    s6_prestige_vs_stage_match: 'prestige',
    s7_effort_to_value: 'effort',
    s8_track_record_resonance: 'record',
};
const ATTR_ORDER = Object.keys(ATTR_LABEL);

const RUNWAY_LABEL: Record<string, string> = {
    tight: 'Tight timeline',
    moderate: 'Plan ahead',
    ample: 'Ample runway',
    rolling: 'Rolling deadline',
};
const RUNWAY_STYLE: Record<string, string> = {
    tight: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    moderate: 'bg-sky-500/15 text-sky-300 border border-sky-500/30',
    ample: 'bg-green-500/15 text-green-300 border border-green-500/30',
    rolling: 'bg-white/[0.06] text-[#8A8578] border border-white/10',
};

type Action = FundingCorrectionPayload['action'];
interface ReviewState { action?: Action; reason: string; note: string; saving?: boolean; saved?: Action; error?: string }

const s = {
    fmHead: 'text-sm font-semibold text-[#F0ECE5] mt-8 mb-0.5',
    fmMeta: 'text-xs text-[#8A8578] mb-3',
    card: 'mb-3 p-4 rounded-xl bg-white/[0.03] border border-white/10',
    cardSaved: 'mb-3 p-4 rounded-xl bg-white/[0.02] border border-white/8 opacity-70',
    crow: 'flex items-center gap-2 flex-wrap',
    type: 'text-[10px] uppercase tracking-wide px-2 py-0.5 rounded bg-white/[0.06] text-[#8A8578]',
    runway: 'text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full font-semibold',
    score: 'text-sm font-bold text-[#F0ECE5] tabular-nums',
    oppName: 'text-[15px] font-semibold text-[#F0ECE5]',
    link: 'text-[#C4D8E8] hover:text-[#DCE8F2] underline underline-offset-2 text-xs ml-auto',
    flags: 'text-xs text-[#b45309] mt-1',
    bars: 'grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 my-3',
    brow: 'flex items-center gap-2 text-[11px] text-[#8A8578]',
    blabel: 'w-16 text-right',
    btrack: 'flex-1 h-1.5 rounded bg-white/8 overflow-hidden',
    bfill: 'h-full bg-[#C4D8E8]',
    bval: 'w-8 tabular-nums',
    just: 'text-xs text-[#33322E] italic border-l-2 border-white/10 pl-2 my-2',
    justFb: 'not-italic text-[#b45309]',
    react: 'flex flex-wrap gap-2 items-center mt-3 pt-3 border-t border-white/5',
    btn: 'px-3 py-1.5 rounded-lg text-sm border transition-colors cursor-pointer disabled:opacity-40',
    approve: 'bg-green-500/10 border-green-500/40 text-green-300 hover:bg-green-500/20',
    boost: 'bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20',
    reject: 'bg-red-500/10 border-red-500/40 text-red-300 hover:bg-red-500/20',
    pin: 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/20',
    sel: 'border-white/25 bg-white/[0.04] rounded-lg px-2 py-1.5 text-xs text-[#F0ECE5]',
    selNeed: 'border-red-500/50 bg-red-500/5 rounded-lg px-2 py-1.5 text-xs text-[#F0ECE5]',
    note: 'flex-1 min-w-[120px] bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-[#F0ECE5] outline-none focus:border-white/25',
    saved: 'text-xs text-green-400',
    err: 'text-red-400 text-xs mt-1',
    empty: 'text-[#8A8578] text-sm py-10 text-center',
} as const;

export function MatchReviewTab({ password }: MatchReviewTabProps) {
    const { data, isLoading, error } = useQuery({
        queryKey: ['dashboard', 'funding-matches', password],
        queryFn: () => fundingAdminService.listMatches(undefined, password),
        enabled: !!password,
        retry: false,
        staleTime: 30_000,
    });

    const [reviews, setReviews] = useState<Record<number, ReviewState>>({});

    const groups = useMemo(() => {
        const by: Record<number, { name: string; email: string; matches: FundingMatch[] }> = {};
        (data ?? []).forEach((m) => {
            const g = by[m.profile_id] ?? {
                name: m.filmmaker_name ?? `Filmmaker #${m.profile_id}`,
                email: m.filmmaker_email ?? '',
                matches: [],
            };
            g.matches.push(m);
            by[m.profile_id] = g;
        });
        return Object.values(by);
    }, [data]);

    function patch(id: number, next: Partial<ReviewState>) {
        setReviews((r) => {
            const prev = r[id] ?? { reason: '', note: '' };
            return { ...r, [id]: { ...prev, ...next } };
        });
    }

    async function record(m: FundingMatch, action: Action) {
        const cur = reviews[m.id] ?? { reason: '', note: '' };
        if (action === 'reject' && !cur.reason) {
            patch(m.id, { action: 'reject', error: 'Pick a reason code to record a rejection.' });
            return;
        }
        patch(m.id, { action, saving: true, error: '' });
        const payload: FundingCorrectionPayload = {
            profile_id: m.profile_id,
            opportunity_id: m.opportunity_id,
            action,
            cycle: m.cycle,
            match_id: m.id,
            reason_code: cur.reason || undefined,
            note: cur.note || undefined,
            score: m.score,
            scores: m.scores,
            breakdown: m.breakdown,
            rubric_version: m.rubric_version ?? undefined,
        };
        try {
            await fundingAdminService.createCorrection(payload, password);
            patch(m.id, { saving: false, saved: action });
        } catch (e) {
            patch(m.id, { saving: false, error: e instanceof Error ? e.message : 'Failed to record.' });
        }
    }

    if (isLoading) return <p className={s.empty}>Loading matches…</p>;
    if (error) return <p className={s.err}>{(error as Error).message}</p>;
    if (!groups.length) {
        return (
            <p className={s.empty}>
                No matches to review. Once the matcher pushes a cycle to <code>/funding/matches</code>, they show up here.
            </p>
        );
    }

    const cycle = data?.[0]?.cycle;
    const total = data?.length ?? 0;
    const reviewed = Object.values(reviews).filter((r) => r.saved).length;

    return (
        <div>
            <p className="text-xs text-[#8A8578] mb-2">
                Cycle <span className="text-[#F0ECE5]">{cycle}</span> · {total} matches · {reviewed} reviewed.
                Every reject needs a reason code — that&apos;s the training signal. Recorded to the append-only corrections log.
            </p>
            {groups.map((g) => (
                <div key={g.email || g.name}>
                    <p className={s.fmHead}>{g.name}</p>
                    <p className={s.fmMeta}>{g.email} · {g.matches.length} proposed</p>
                    {g.matches.map((m) => {
                        const rv = reviews[m.id] ?? { reason: '', note: '' };
                        const done = rv.saved;
                        const runway = m.flags?.find((f) => f.startsWith('runway:'))?.split(':')[1];
                        const otherFlags = (m.flags ?? []).filter((f) => !f.startsWith('runway:'));
                        return (
                            <div key={m.id} className={done ? s.cardSaved : s.card}>
                                <div className={s.crow}>
                                    <span className={s.type}>{m.opportunity_type}</span>
                                    <span className={s.score}>{m.score.toFixed(3)}</span>
                                    <span className={s.oppName}>{m.opportunity_name}</span>
                                    {runway && (
                                        <span className={`${s.runway} ${RUNWAY_STYLE[runway] ?? RUNWAY_STYLE.rolling}`}>
                                            {RUNWAY_LABEL[runway] ?? runway}
                                        </span>
                                    )}
                                    {!m.s5_model_scored && <span className={s.type}>s5 fallback</span>}
                                </div>
                                {otherFlags.length > 0 && <div className={s.flags}>⚑ {otherFlags.join(', ')}</div>}

                                <div className={s.bars}>
                                    {ATTR_ORDER.filter((k) => k in m.scores).map((k) => {
                                        const v = m.scores[k] ?? 0;
                                        return (
                                            <div key={k} className={s.brow}>
                                                <span className={s.blabel}>{ATTR_LABEL[k]}</span>
                                                <span className={s.btrack}><span className={s.bfill} style={{ width: `${Math.round(v * 100)}%` }} /></span>
                                                <span className={s.bval}>{v.toFixed(2)}</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {m.s5_justification && (
                                    <p className={s.just}>
                                        s5: {m.s5_justification}
                                        {!m.s5_model_scored && <span className={s.justFb}> (keyword fallback)</span>}
                                    </p>
                                )}

                                {done ? (
                                    <div className={s.react}>
                                        <span className={s.saved}>✓ recorded: {rv.saved}{rv.reason ? ` (${rv.reason})` : ''}</span>
                                        <button className={`${s.btn} border-white/10 text-[#8A8578] hover:text-[#F0ECE5]`} onClick={() => patch(m.id, { saved: undefined })}>
                                            change
                                        </button>
                                    </div>
                                ) : (
                                    <div className={s.react}>
                                        <button className={`${s.btn} ${s.approve}`} onClick={() => record(m, 'approve')} disabled={rv.saving}>✓ approve</button>
                                        <button className={`${s.btn} ${s.boost}`} onClick={() => record(m, 'boost')} disabled={rv.saving}>⬆ boost</button>
                                        <button className={`${s.btn} ${s.reject}`} onClick={() => record(m, 'reject')} disabled={rv.saving}>✕ reject</button>
                                        <button className={`${s.btn} ${s.pin}`} onClick={() => record(m, 'pin')} disabled={rv.saving}>📌 pin</button>
                                        <select
                                            className={rv.action === 'reject' && !rv.reason ? s.selNeed : s.sel}
                                            value={rv.reason}
                                            onChange={(e) => patch(m.id, { reason: e.target.value })}
                                        >
                                            <option value="">reason…</option>
                                            {REASONS.map((rc) => <option key={rc} value={rc}>{rc}</option>)}
                                        </select>
                                        <input
                                            className={s.note}
                                            placeholder="note (optional)"
                                            value={rv.note}
                                            onChange={(e) => patch(m.id, { note: e.target.value })}
                                        />
                                    </div>
                                )}
                                {rv.error && <p className={s.err}>{rv.error}</p>}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
