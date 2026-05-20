'use client';

import { useState } from 'react';
import { whitelistAdminService } from '../services/whitelist.service';
import type { WhitelistEntry, WaitlistEntry } from '../services/whitelist.service';

interface SystemManagementTabProps {
    password: string;
    whitelist: WhitelistEntry[] | undefined;
    waitlist: WaitlistEntry[] | undefined;
    loading: boolean;
    onRefresh: () => void;
}

const s = {
    section: 'mb-10',
    sectionTitle: 'text-xs tracking-[0.25em] uppercase text-[#8A8578] mb-4',
    table: 'w-full text-sm',
    th: 'text-left text-xs tracking-wide text-[#8A8578] pb-2 border-b border-white/8 font-normal',
    td: 'py-2.5 border-b border-white/5 text-[#F0ECE5] align-middle',
    tdMuted: 'py-2.5 border-b border-white/5 text-[#8A8578] text-xs align-middle',
    removeBtn: 'text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer px-2 py-1 rounded hover:bg-red-400/10',
    addRow: 'flex gap-2 mt-4',
    input: 'flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-[#F0ECE5] placeholder-[#8A8578] outline-none focus:border-white/25 transition-colors',
    addBtn: 'px-4 py-2 rounded-lg bg-white/[0.06] border border-white/15 text-sm text-[#F0ECE5] hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default',
    emptyRow: 'py-4 text-[#8A8578] text-sm',
    error: 'text-red-400 text-xs mt-2',
    success: 'text-green-400 text-xs mt-2',
} as const;

function formatDate(ts: number) {
    return new Date(ts * 1000).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}

export function SystemManagementTab({ password, whitelist, waitlist, loading, onRefresh }: SystemManagementTabProps) {
    const [addEmail, setAddEmail] = useState('');
    const [addLoading, setAddLoading] = useState(false);
    const [addError, setAddError] = useState('');
    const [addSuccess, setAddSuccess] = useState('');
    const [removing, setRemoving] = useState<string | null>(null);

    async function handleAdd() {
        const email = addEmail.trim();
        if (!email || !email.includes('@')) {
            setAddError('Enter a valid email.');
            return;
        }
        setAddLoading(true);
        setAddError('');
        setAddSuccess('');
        try {
            await whitelistAdminService.addToWhitelist(email, password);
            setAddSuccess(`${email} added to whitelist.`);
            setAddEmail('');
            onRefresh();
        } catch {
            setAddError('Failed to add. Check the email and try again.');
        } finally {
            setAddLoading(false);
        }
    }

    async function handleRemove(email: string) {
        setRemoving(email);
        try {
            await whitelistAdminService.removeFromWhitelist(email, password);
            onRefresh();
        } catch {
            // silently fail — refresh will show current state
        } finally {
            setRemoving(null);
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col gap-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-10 rounded-xl bg-white/4 animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div>
            {/* Creator Whitelist */}
            <div className={s.section}>
                <p className={s.sectionTitle}>Creator Whitelist</p>
                <table className={s.table}>
                    <thead>
                        <tr>
                            <th className={s.th}>Email</th>
                            <th className={s.th}>User ID</th>
                            <th className={s.th}>Added</th>
                            <th className={s.th}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {!whitelist || whitelist.length === 0 ? (
                            <tr>
                                <td className={s.emptyRow} colSpan={4}>No whitelisted creators yet.</td>
                            </tr>
                        ) : (
                            whitelist.map(entry => (
                                <tr key={entry.id}>
                                    <td className={s.td}>{entry.email}</td>
                                    <td className={s.tdMuted}>{entry.user_id ?? '—'}</td>
                                    <td className={s.tdMuted}>{formatDate(entry.created_ts)}</td>
                                    <td className={s.td}>
                                        <button
                                            className={s.removeBtn}
                                            onClick={() => handleRemove(entry.email)}
                                            disabled={removing === entry.email}
                                        >
                                            {removing === entry.email ? 'Removing…' : 'Remove'}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                <div className={s.addRow}>
                    <input
                        type="email"
                        className={s.input}
                        placeholder="email@example.com"
                        value={addEmail}
                        onChange={e => setAddEmail(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }}
                    />
                    <button className={s.addBtn} onClick={handleAdd} disabled={addLoading}>
                        {addLoading ? 'Adding…' : 'Add to Whitelist'}
                    </button>
                </div>
                {addError && <p className={s.error}>{addError}</p>}
                {addSuccess && <p className={s.success}>{addSuccess}</p>}
            </div>

            {/* Filmmaker Waitlist */}
            <div className={s.section}>
                <p className={s.sectionTitle}>Filmmaker Waitlist</p>
                <table className={s.table}>
                    <thead>
                        <tr>
                            <th className={s.th}>Email</th>
                            <th className={s.th}>Variant</th>
                            <th className={s.th}>Submitted</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!waitlist || waitlist.length === 0 ? (
                            <tr>
                                <td className={s.emptyRow} colSpan={3}>No waitlist submissions yet.</td>
                            </tr>
                        ) : (
                            waitlist.map(entry => (
                                <tr key={entry.id}>
                                    <td className={s.td}>{entry.email}</td>
                                    <td className={s.tdMuted}>{entry.variant ?? '—'}</td>
                                    <td className={s.tdMuted}>{formatDate(entry.created_ts)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
