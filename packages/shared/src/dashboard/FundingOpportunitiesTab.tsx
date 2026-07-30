'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    fundingAdminService,
    type FundingOpportunity,
    type FundingOpportunityUpdate,
} from '../services/funding.service';

interface FundingOpportunitiesTabProps {
    password: string;
}

const STATUSES: { id: string; label: string }[] = [
    { id: 'needs_review', label: 'Needs review' },
    { id: 'active', label: 'Active' },
    { id: 'expired', label: 'Expired' },
];

const s = {
    bar: 'flex gap-2 mb-6',
    chip: 'px-3 py-1.5 rounded-full text-sm border transition-colors cursor-pointer',
    chipOn: 'bg-white/[0.10] border-white/30 text-[#F0ECE5]',
    chipOff: 'bg-white/[0.02] border-white/10 text-[#8A8578] hover:text-[#F0ECE5]',
    card: 'mb-4 p-4 rounded-xl bg-white/[0.03] border border-white/10',
    name: 'text-[#F0ECE5] text-base font-semibold',
    meta: 'text-xs text-[#8A8578] mt-0.5',
    link: 'text-[#C4D8E8] hover:text-[#DCE8F2] underline underline-offset-2 text-xs',
    desc: 'text-sm text-[#33322E] mt-2',
    fieldRow: 'flex flex-wrap gap-4 items-end mt-3',
    fieldLabel: 'block text-[11px] tracking-wide text-[#8A8578] mb-1',
    numInput: 'w-16 bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1.5 text-sm text-[#F0ECE5] outline-none focus:border-white/25',
    dateInput: 'bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1.5 text-sm text-[#F0ECE5] outline-none focus:border-white/25',
    ta: 'w-full mt-2 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-[#F0ECE5] outline-none focus:border-white/25 resize-y',
    actions: 'flex flex-wrap gap-2 items-center mt-3 pt-3 border-t border-white/5',
    btn: 'px-3 py-1.5 rounded-lg text-sm border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default',
    btnNeutral: 'bg-white/[0.06] border-white/15 text-[#F0ECE5] hover:bg-white/10',
    btnVerify: 'bg-[#C4D8E8]/[0.10] border-[#C4D8E8]/40 text-[#C4D8E8] hover:bg-[#C4D8E8]/20',
    btnGhost: 'bg-transparent border-white/10 text-[#8A8578] hover:text-[#F0ECE5]',
    btnDanger: 'bg-red-500/10 border-red-500/30 text-red-300 hover:bg-red-500/20',
    err: 'text-red-400 text-xs mt-2',
    tag: 'text-[10px] uppercase tracking-wide px-2 py-0.5 rounded bg-white/[0.06] text-[#8A8578]',
    empty: 'text-[#8A8578] text-sm py-8 text-center',
} as const;

function fmtCents(rng: FundingOpportunity['amount_cents']): string {
    if (!rng) return 'in-kind / unset';
    const d = (c: number | null) => (c == null ? '?' : `$${Math.round(c / 100).toLocaleString()}`);
    if (rng.min && rng.max && rng.min !== rng.max) return `${d(rng.min)}–${d(rng.max)}`;
    return d(rng.min ?? rng.max);
}
function tsToDateInput(ts: number): string {
    if (!ts) return '';
    return new Date(ts * 1000).toISOString().slice(0, 10);
}
function dateInputToTs(v: string): number {
    if (!v) return 0;
    return Math.floor(new Date(`${v}T00:00:00Z`).getTime() / 1000);
}

function OpportunityCard({
    opp, password, onChanged,
}: { opp: FundingOpportunity; password: string; onChanged: () => void }) {
    const [prestige, setPrestige] = useState<string>(opp.prestige != null ? String(opp.prestige) : '');
    const [burden, setBurden] = useState<string>(opp.application_burden != null ? String(opp.application_burden) : '');
    const [deadline, setDeadline] = useState<string>(tsToDateInput(opp.deadline_ts));
    const [showRaw, setShowRaw] = useState(false);
    const [rawText, setRawText] = useState(() => JSON.stringify(opp, null, 2));
    const [busy, setBusy] = useState<string>('');
    const [err, setErr] = useState('');

    const inlineFields = (): FundingOpportunityUpdate => {
        const f: FundingOpportunityUpdate = {};
        f.prestige = prestige === '' ? null : Number(prestige);
        f.application_burden = burden === '' ? null : Number(burden);
        f.deadline_ts = dateInputToTs(deadline);
        return f;
    };

    async function run(label: string, payload: FundingOpportunityUpdate) {
        setBusy(label);
        setErr('');
        try {
            await fundingAdminService.updateOpportunity(opp.id, payload, password);
            onChanged();
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Update failed.');
        } finally {
            setBusy('');
        }
    }

    async function saveInline() { await run('save', inlineFields()); }

    async function verify() {
        // Guard: the matcher needs prestige + application_burden (s6/s7). Don't activate without them.
        if (prestige === '' || burden === '') {
            setErr('Set prestige and application burden before activating — the matcher needs them.');
            return;
        }
        await run('verify', { ...inlineFields(), status: 'active' });
    }

    async function archive() { await run('archive', { status: 'expired' }); }

    async function saveRaw() {
        let parsed: FundingOpportunityUpdate;
        try {
            parsed = JSON.parse(rawText);
        } catch {
            setErr('Raw JSON is not valid.');
            return;
        }
        delete (parsed as Record<string, unknown>).id;
        delete (parsed as Record<string, unknown>).created_ts;
        await run('raw', parsed);
    }

    async function del() {
        setBusy('delete');
        setErr('');
        try {
            await fundingAdminService.deleteOpportunity(opp.id, password);
            onChanged();
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Delete failed.');
        } finally {
            setBusy('');
        }
    }

    const themes = opp.themes?.length ? opp.themes.join(', ') : '—';

    return (
        <div className={s.card}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <span className={s.name}>{opp.name}</span>
                    <div className={s.meta}>
                        {opp.org || '—'} · <span className={s.tag}>{opp.type}</span> · {fmtCents(opp.amount_cents)} · {opp.recurring} · src: {opp.source}
                    </div>
                </div>
                {opp.url && <a href={opp.url} target="_blank" rel="noopener noreferrer" className={s.link}>open ↗</a>}
            </div>
            {opp.description && <p className={s.desc}>{opp.description}</p>}
            <div className={s.meta}>themes: {themes}</div>

            <div className={s.fieldRow}>
                <div>
                    <label className={s.fieldLabel}>Prestige (1–5)</label>
                    <input className={s.numInput} type="number" min={1} max={5} value={prestige} onChange={(e) => setPrestige(e.target.value)} />
                </div>
                <div>
                    <label className={s.fieldLabel}>Burden (1–5)</label>
                    <input className={s.numInput} type="number" min={1} max={5} value={burden} onChange={(e) => setBurden(e.target.value)} />
                </div>
                <div>
                    <label className={s.fieldLabel}>Deadline</label>
                    <input className={s.dateInput} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
                </div>
            </div>

            {showRaw && (
                <textarea className={s.ta} rows={14} value={rawText} onChange={(e) => setRawText(e.target.value)} spellCheck={false} />
            )}

            <div className={s.actions}>
                <button className={`${s.btn} ${s.btnNeutral}`} onClick={saveInline} disabled={!!busy}>
                    {busy === 'save' ? 'Saving…' : 'Save'}
                </button>
                {opp.status !== 'active' && (
                    <button className={`${s.btn} ${s.btnVerify}`} onClick={verify} disabled={!!busy}>
                        {busy === 'verify' ? 'Activating…' : '✓ Verify & activate'}
                    </button>
                )}
                {opp.status !== 'expired' && (
                    <button className={`${s.btn} ${s.btnGhost}`} onClick={archive} disabled={!!busy}>Archive</button>
                )}
                <button className={`${s.btn} ${s.btnGhost}`} onClick={() => setShowRaw((v) => !v)}>
                    {showRaw ? 'Hide raw' : 'Edit raw'}
                </button>
                {showRaw && (
                    <button className={`${s.btn} ${s.btnNeutral}`} onClick={saveRaw} disabled={!!busy}>
                        {busy === 'raw' ? 'Saving…' : 'Save raw JSON'}
                    </button>
                )}
                <span className="flex-1" />
                <span className={s.tag}>{opp.status}{opp.verified_ts ? ' · verified' : ''}</span>
                <button className={`${s.btn} ${s.btnDanger}`} onClick={del} disabled={!!busy}>
                    {busy === 'delete' ? 'Deleting…' : 'Delete'}
                </button>
            </div>
            {err && <p className={s.err}>{err}</p>}
        </div>
    );
}

export function FundingOpportunitiesTab({ password }: FundingOpportunitiesTabProps) {
    const qc = useQueryClient();
    const [status, setStatus] = useState<string>('needs_review');
    const [showAdd, setShowAdd] = useState(false);
    const [addText, setAddText] = useState(
        '{\n  "type": "grant",\n  "name": "",\n  "url": "",\n  "org": "",\n  "description": ""\n}',
    );
    const [addErr, setAddErr] = useState('');
    const [adding, setAdding] = useState(false);

    const { data, isLoading, error } = useQuery({
        queryKey: ['dashboard', 'funding-opps', status, password],
        queryFn: () => fundingAdminService.listOpportunities(status, password),
        enabled: !!password,
        retry: false,
        staleTime: 30_000,
    });

    function refresh() {
        qc.invalidateQueries({ queryKey: ['dashboard', 'funding-opps'] });
    }

    async function handleAdd() {
        let parsed: Partial<FundingOpportunity>;
        try {
            parsed = JSON.parse(addText);
        } catch {
            setAddErr('Not valid JSON.');
            return;
        }
        if (!parsed.type || !parsed.name) {
            setAddErr('type and name are required.');
            return;
        }
        setAdding(true);
        setAddErr('');
        try {
            await fundingAdminService.createOpportunity(parsed, password);
            setShowAdd(false);
            refresh();
        } catch (e) {
            setAddErr(e instanceof Error ? e.message : 'Create failed.');
        } finally {
            setAdding(false);
        }
    }

    return (
        <div>
            <div className={s.bar}>
                {STATUSES.map((st) => (
                    <button
                        key={st.id}
                        onClick={() => setStatus(st.id)}
                        className={`${s.chip} ${status === st.id ? s.chipOn : s.chipOff}`}
                    >
                        {st.label}
                    </button>
                ))}
                <span className="flex-1" />
                <button className={`${s.chip} ${s.chipOff}`} onClick={() => setShowAdd((v) => !v)}>+ Add by hand</button>
            </div>

            {showAdd && (
                <div className={s.card}>
                    <p className={s.fieldLabel}>New opportunity (JSON — lands as needs_review)</p>
                    <textarea className={s.ta} rows={8} value={addText} onChange={(e) => setAddText(e.target.value)} spellCheck={false} />
                    <div className={s.actions}>
                        <button className={`${s.btn} ${s.btnNeutral}`} onClick={handleAdd} disabled={adding}>
                            {adding ? 'Adding…' : 'Create'}
                        </button>
                    </div>
                    {addErr && <p className={s.err}>{addErr}</p>}
                </div>
            )}

            {isLoading && <p className={s.empty}>Loading…</p>}
            {error && <p className={s.err}>{(error as Error).message}</p>}
            {data && data.length === 0 && <p className={s.empty}>No opportunities with status “{status}”.</p>}
            {data?.map((opp) => (
                <OpportunityCard key={opp.id} opp={opp} password={password} onChanged={refresh} />
            ))}
        </div>
    );
}
