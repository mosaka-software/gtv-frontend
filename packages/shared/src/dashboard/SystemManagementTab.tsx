'use client';

import { useEffect, useState } from 'react';
import { whitelistAdminService } from '../services/whitelist.service';
import type { WhitelistEntry, WaitlistEntry } from '../services/whitelist.service';
import { userAdminService } from '../services/userAdmin.service';
import type { UserLookup } from '../services/userAdmin.service';
import { getFeatureFlag, setFeatureFlag } from '../lib/featureFlags';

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
    dangerBtn: 'px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/40 text-sm text-red-300 hover:bg-red-500/25 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default',
    previewCard: 'mt-4 p-4 rounded-lg bg-white/[0.03] border border-white/10 text-sm',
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

    const [nudgeEnabled, setNudgeEnabled] = useState<boolean | null>(null);
    const [nudgeSaving, setNudgeSaving] = useState(false);
    const [nudgeError, setNudgeError] = useState('');

    // Delete-user danger zone. Look-up is the preview; delete is the confirm.
    const [delUsername, setDelUsername] = useState('');
    const [delLookup, setDelLookup] = useState<UserLookup | null>(null);
    const [delLoading, setDelLoading] = useState(false);
    const [delDeleting, setDelDeleting] = useState(false);
    const [delError, setDelError] = useState('');
    const [delSuccess, setDelSuccess] = useState('');

    async function handleLookupUser() {
        const username = delUsername.trim();
        if (!username) return;
        setDelLoading(true);
        setDelError('');
        setDelSuccess('');
        setDelLookup(null);
        try {
            setDelLookup(await userAdminService.lookup(username, password));
        } catch (e) {
            setDelError(e instanceof Error ? e.message : 'Lookup failed.');
        } finally {
            setDelLoading(false);
        }
    }

    async function handleDeleteUser() {
        if (!delLookup || delLookup.blocked) return;
        setDelDeleting(true);
        setDelError('');
        try {
            await userAdminService.delete(
                delLookup.user_id,
                delLookup.username ?? '',
                password,
            );
            setDelSuccess(`Deleted ${delLookup.username ?? delLookup.user_id}.`);
            setDelLookup(null);
            setDelUsername('');
        } catch (e) {
            setDelError(e instanceof Error ? e.message : 'Delete failed.');
        } finally {
            setDelDeleting(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        getFeatureFlag('signup_nudge_enabled').then(v => {
            if (!cancelled) setNudgeEnabled(v);
        });
        return () => { cancelled = true; };
    }, []);

    async function handleToggleNudge() {
        if (nudgeEnabled === null || nudgeSaving) return;
        const next = !nudgeEnabled;
        setNudgeSaving(true);
        setNudgeError('');
        const prev = nudgeEnabled;
        setNudgeEnabled(next);
        try {
            await setFeatureFlag('signup_nudge_enabled', next);
        } catch (e) {
            setNudgeEnabled(prev);
            setNudgeError(e instanceof Error ? e.message : 'Failed to save.');
        } finally {
            setNudgeSaving(false);
        }
    }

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
            {/* Feature Flags */}
            <div className={s.section}>
                <p className={s.sectionTitle}>Feature Flags</p>
                <div className="flex items-center justify-between py-3 border-b border-white/5">
                    <div>
                        <p className="text-sm text-[#F0ECE5]">Sign-up nudge popup</p>
                        <p className="text-xs text-[#8A8578] mt-0.5">
                            Shows a &ldquo;create an account&rdquo; modal to logged-out visitors 8s after they land.
                        </p>
                    </div>
                    <button
                        onClick={handleToggleNudge}
                        disabled={nudgeEnabled === null || nudgeSaving}
                        className="relative w-11 h-6 rounded-full transition-colors disabled:opacity-50 cursor-pointer"
                        style={{ backgroundColor: nudgeEnabled ? '#C4D8E8' : 'rgba(255,255,255,0.12)' }}
                        aria-pressed={nudgeEnabled === true}
                        aria-label="Toggle sign-up nudge popup"
                    >
                        <span
                            className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform"
                            style={{ transform: nudgeEnabled ? 'translateX(22px)' : 'translateX(2px)' }}
                        />
                    </button>
                </div>
                {nudgeError && <p className={s.error}>{nudgeError}</p>}
            </div>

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

            {/* Danger Zone — Delete User */}
            <div className={s.section}>
                <p className={s.sectionTitle}>Delete User</p>
                <p className="text-xs text-[#8A8578] mb-3">
                    Look up a user by username to preview what will be removed, then confirm.
                    Users with transaction history are blocked.
                </p>
                <div className={s.addRow}>
                    <input
                        type="text"
                        className={s.input}
                        placeholder="username"
                        value={delUsername}
                        onChange={e => { setDelUsername(e.target.value); setDelLookup(null); setDelSuccess(''); }}
                        onKeyDown={e => { if (e.key === 'Enter') handleLookupUser(); }}
                    />
                    <button className={s.addBtn} onClick={handleLookupUser} disabled={delLoading || !delUsername.trim()}>
                        {delLoading ? 'Looking up…' : 'Look up'}
                    </button>
                </div>
                {delError && <p className={s.error}>{delError}</p>}
                {delSuccess && <p className={s.success}>{delSuccess}</p>}

                {delLookup && (
                    <div className={s.previewCard}>
                        <div className="flex flex-col gap-1 text-[#F0ECE5]">
                            <div><span className="text-[#8A8578]">User ID:</span> {delLookup.user_id}</div>
                            <div><span className="text-[#8A8578]">Email:</span> {delLookup.email ?? '—'}</div>
                        </div>
                        <div className="mt-3">
                            <p className="text-xs tracking-wide text-[#8A8578] mb-1">Will be removed / detached:</p>
                            <ul className="text-xs text-[#F0ECE5] grid grid-cols-2 gap-x-6 gap-y-0.5">
                                {Object.entries(delLookup.references).map(([label, count]) => (
                                    <li key={label} className={count > 0 ? '' : 'text-[#8A8578]'}>
                                        {label}: {count}
                                    </li>
                                ))}
                            </ul>
                            <p className="text-[10px] text-[#8A8578] mt-2 leading-relaxed">
                                Cascade also removes media/cover art for the above episodes and any
                                registrations to this user&apos;s events (including other users&apos;).
                            </p>
                        </div>
                        {delLookup.blocked ? (
                            <p className={s.error}>
                                Blocked: user has {delLookup.transaction_count} transaction(s). Resolve their
                                financial records before deleting.
                            </p>
                        ) : (
                            <button className={`${s.dangerBtn} mt-4`} onClick={handleDeleteUser} disabled={delDeleting}>
                                {delDeleting ? 'Deleting…' : `Delete ${delLookup.username ?? 'user'} permanently`}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
