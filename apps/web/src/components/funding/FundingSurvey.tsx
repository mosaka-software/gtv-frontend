'use client';

import { SelectDropdown } from '@/components/shared/SelectDropdown';
import { Toggle } from '@/components/shared/Toggle';
import { fundingService, type FundingProfilePayload } from '@guillotine/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';

// ---------------------------------------------------------------------------
// Options (values are the canonical tokens the matcher expects)
// ---------------------------------------------------------------------------

const CAREER_STAGE = [
    { value: 'student', label: 'Student' },
    { value: 'emerging', label: 'Emerging' },
    { value: 'mid', label: 'Mid-career' },
    { value: 'established', label: 'Established' },
];

const PROJECT_STAGE = [
    { value: 'development', label: 'Development' },
    { value: 'preproduction', label: 'Pre-production' },
    { value: 'production', label: 'Production' },
    { value: 'post', label: 'Post' },
    { value: 'distribution', label: 'Distribution' },
];

const FISCAL_SPONSOR = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
    { value: 'unsure', label: "What's that?" },
];

const FORMATS = [
    { value: 'narrative_feature', label: 'Narrative feature' },
    { value: 'short', label: 'Short' },
    { value: 'doc_feature', label: 'Documentary feature' },
    { value: 'doc_short', label: 'Documentary short' },
    { value: 'episodic', label: 'Episodic / series' },
    { value: 'animation', label: 'Animation' },
    { value: 'experimental', label: 'Experimental' },
    { value: 'music_video', label: 'Music video' },
    { value: 'commercial', label: 'Commercial / branded' },
];

const FUNDING_USE = [
    { value: 'production', label: 'Production' },
    { value: 'post', label: 'Post' },
    { value: 'festival_run', label: 'Festival run' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'living_stipend', label: 'Living stipend' },
    { value: 'equipment', label: 'Equipment' },
];

const DEMOGRAPHICS = [
    { value: 'black', label: 'Black' },
    { value: 'latino', label: 'Latino / Hispanic' },
    { value: 'aapi', label: 'Asian / Pacific Islander' },
    { value: 'indigenous', label: 'Indigenous' },
    { value: 'women', label: 'Woman' },
    { value: 'nonbinary', label: 'Nonbinary' },
    { value: 'lgbtq', label: 'LGBTQ+' },
    { value: 'disability', label: 'Disability' },
    { value: 'veteran', label: 'Veteran' },
    { value: 'immigrant', label: 'Immigrant' },
];

// Amount bands → {min,max} integer cents. Upper open-ended band uses max:null.
const AMOUNT_BANDS = [
    { value: 'lt5k', label: 'Under $5k', min: 0, max: 500000 },
    { value: '5-15k', label: '$5k – $15k', min: 500000, max: 1500000 },
    { value: '15-30k', label: '$15k – $30k', min: 1500000, max: 3000000 },
    { value: '30-75k', label: '$30k – $75k', min: 3000000, max: 7500000 },
    { value: '75-150k', label: '$75k – $150k', min: 7500000, max: 15000000 },
    { value: 'gt150k', label: '$150k+', min: 15000000, max: null as number | null },
];

function bandToCents(value: string): { min: number | null; max: number | null } | null {
    const b = AMOUNT_BANDS.find((x) => x.value === value);
    return b ? { min: b.min, max: b.max } : null;
}

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormState {
    name: string;
    email: string;
    location_city: string;
    location_region: string;
    location_country: string;
    career_stage: string;
    formats: string[];
    genres: string; // comma-separated free text → split on submit
    past_work_links: string; // one per line → split on submit
    track_record: string;
    project_logline: string;
    project_stage: string;
    budget_band: string;
    seeking_band: string;
    funding_use: string[];
    fiscal_sponsor: string;
    communities_themes: string;
    favorite_brands: string;
    demographics: string[];
    consent_demographics: boolean;
    can_travel: boolean;
    notes: string;
}

const EMPTY: FormState = {
    name: '', email: '', location_city: '', location_region: '', location_country: 'US',
    career_stage: '', formats: [], genres: '', past_work_links: '', track_record: '',
    project_logline: '', project_stage: '', budget_band: '', seeking_band: '',
    funding_use: [], fiscal_sponsor: 'no', communities_themes: '', favorite_brands: '',
    demographics: [], consent_demographics: false, can_travel: false, notes: '',
};

const DRAFT_KEY = 'dory_funding_draft';
const STEPS = ['You', 'Your work', 'Your project', 'Signals'];
const LOGLINE_MAX = 280;

// US states + DC. `location_region` is stored as the ISO "US-XX" code so it matches the
// funding matcher's geo filter directly (no free-text normalization needed on this path).
const US_STATES: { code: string; name: string }[] = [
    { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' }, { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' }, { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' }, { code: 'DC', name: 'District of Columbia' },
    { code: 'FL', name: 'Florida' }, { code: 'GA', name: 'Georgia' }, { code: 'HI', name: 'Hawaii' },
    { code: 'ID', name: 'Idaho' }, { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' },
    { code: 'IA', name: 'Iowa' }, { code: 'KS', name: 'Kansas' }, { code: 'KY', name: 'Kentucky' },
    { code: 'LA', name: 'Louisiana' }, { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' },
    { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' }, { code: 'MN', name: 'Minnesota' },
    { code: 'MS', name: 'Mississippi' }, { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' },
    { code: 'NE', name: 'Nebraska' }, { code: 'NV', name: 'Nevada' }, { code: 'NH', name: 'New Hampshire' },
    { code: 'NJ', name: 'New Jersey' }, { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' },
    { code: 'NC', name: 'North Carolina' }, { code: 'ND', name: 'North Dakota' }, { code: 'OH', name: 'Ohio' },
    { code: 'OK', name: 'Oklahoma' }, { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' },
    { code: 'RI', name: 'Rhode Island' }, { code: 'SC', name: 'South Carolina' }, { code: 'SD', name: 'South Dakota' },
    { code: 'TN', name: 'Tennessee' }, { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' },
    { code: 'VT', name: 'Vermont' }, { code: 'VA', name: 'Virginia' }, { code: 'WA', name: 'Washington' },
    { code: 'WV', name: 'West Virginia' }, { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' },
];

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------

function Field({ label, children, hint, required }: { label: string; children: React.ReactNode; hint?: string; required?: boolean }) {
    return (
        <div className="mb-5">
            <p className="text-sm font-medium text-guillotine-text mb-1.5">
                {label}
                {required && <span className="text-guillotine-accent ml-0.5">*</span>}
            </p>
            {children}
            {hint && <p className="text-xs text-guillotine-text-secondary mt-1">{hint}</p>}
        </div>
    );
}

const inputClass =
    'w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-guillotine-text ' +
    'placeholder-guillotine-text-secondary/50 focus:outline-none focus:border-white/30 transition-colors text-sm';

function ChipMultiSelect({
    options, selected, onToggle, disabled = false,
}: {
    options: { value: string; label: string }[];
    selected: string[];
    onToggle: (value: string) => void;
    disabled?: boolean;
}) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((opt) => {
                const active = selected.includes(opt.value);
                return (
                    <button
                        key={opt.value}
                        type="button"
                        disabled={disabled}
                        onClick={() => onToggle(opt.value)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                            disabled
                                ? 'opacity-40 cursor-not-allowed border-guillotine-border text-guillotine-text-secondary'
                                : active
                                ? 'bg-guillotine-accent/12 border-guillotine-accent/60 text-guillotine-accent cursor-pointer'
                                : 'bg-white/[0.03] border-white/15 text-guillotine-text-secondary hover:text-guillotine-text hover:border-white/30 cursor-pointer'
                        }`}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Survey
// ---------------------------------------------------------------------------

export function FundingSurvey() {
    const [form, setForm] = useState<FormState>(EMPTY);
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [hydrated, setHydrated] = useState(false);

    // Restore draft
    useEffect(() => {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (raw) setForm({ ...EMPTY, ...JSON.parse(raw) });
        } catch {
            /* ignore malformed draft */
        }
        setHydrated(true);
    }, []);

    // Persist draft
    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        } catch {
            /* ignore quota / private-mode errors */
        }
    }, [form, hydrated]);

    function set<K extends keyof FormState>(key: K, value: FormState[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    function toggleIn(key: 'formats' | 'funding_use' | 'demographics', value: string) {
        setForm((f) => {
            const cur = f[key];
            return { ...f, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] };
        });
    }

    function validateStep(s: number): string {
        if (s === 0) {
            if (!form.name.trim()) return 'Your name is required.';
            if (!form.email.trim() || !form.email.includes('@')) return 'A valid email is required.';
            if (!form.location_country.trim()) return 'Your country is required.';
            if (!form.career_stage) return 'Pick your career stage.';
        }
        if (s === 1) {
            if (form.formats.length === 0) return 'Pick at least one format you work in.';
        }
        if (s === 2) {
            if (!form.project_logline.trim()) return 'A logline is required. It is our highest-signal field.';
            if (!form.project_stage) return 'Pick your project stage.';
        }
        return '';
    }

    function next() {
        const msg = validateStep(step);
        if (msg) { setError(msg); return; }
        setError('');
        setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }

    function back() {
        setError('');
        setStep((s) => Math.max(s - 1, 0));
    }

    function buildPayload(): FundingProfilePayload {
        const demographics = form.consent_demographics ? form.demographics : [];
        return {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            location_country: form.location_country.trim(),
            career_stage: form.career_stage,
            project_logline: form.project_logline.trim(),
            project_stage: form.project_stage,
            location_city: form.location_city.trim() || undefined,
            location_region: form.location_region.trim() || undefined,
            formats: form.formats,
            genres: form.genres.split(',').map((g) => g.trim()).filter(Boolean),
            past_work_links: form.past_work_links.split('\n').map((l) => l.trim()).filter(Boolean),
            track_record: form.track_record.trim() || undefined,
            budget_range_cents: bandToCents(form.budget_band),
            seeking_cents: bandToCents(form.seeking_band),
            funding_use: form.funding_use,
            fiscal_sponsor: form.fiscal_sponsor,
            communities_themes: form.communities_themes.trim() || undefined,
            favorite_brands: form.favorite_brands.trim() || undefined,
            demographics,
            consent_demographics: form.consent_demographics,
            can_travel: form.can_travel,
            notes: form.notes.trim() || undefined,
        };
    }

    async function submit() {
        for (let s = 0; s <= 2; s++) {
            const msg = validateStep(s);
            if (msg) { setStep(s); setError(msg); return; }
        }
        setLoading(true);
        setError('');
        try {
            const res = await fundingService.submitProfile(buildPayload());
            try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
            setConfirmed(Boolean(res?.confirmed));
            setSubmitted(true);
        } catch {
            setError('Something went wrong submitting your survey. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    if (submitted) {
        return (
            <div className="w-full max-w-xl">
                <p className="font-[family-name:var(--font-display)] text-guillotine-text tracking-[6px] uppercase text-sm mb-8">
                    Greenlight
                </p>
                {confirmed ? (
                    <>
                        <h1 className="text-guillotine-text text-2xl leading-snug mb-4">Your info&apos;s updated.</h1>
                        <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-8">
                            Got it. We&apos;ll use your updated info for your next batch of matches. No need to
                            reconfirm your email. Reply to any email from us and we&apos;ll read it.
                        </p>
                    </>
                ) : (
                    <>
                        <h1 className="text-guillotine-text text-2xl leading-snug mb-4">Check your email to confirm.</h1>
                        <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-3">
                            We just sent a confirmation link to <span className="text-guillotine-text">{form.email}</span>.
                            Tap it and we&apos;ll start sending you funding matched to your work, reviewed by real
                            people on our team before it goes out.
                        </p>
                        <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-8">
                            Don&apos;t see it? Check your spam or promotions folder. We&apos;re a new sender, so it
                            sometimes lands there. Move it to your inbox and future ones will show up right.
                        </p>
                    </>
                )}
                <p className="text-guillotine-text-secondary text-sm">
                    Want the full Dory profile too?{' '}
                    <Link href="/sign-up" className="text-guillotine-accent hover:text-guillotine-accent-hover underline underline-offset-2">
                        Create an account →
                    </Link>
                </p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-xl">
            <p className="font-[family-name:var(--font-display)] text-guillotine-text tracking-[6px] uppercase text-sm mb-4">
                Sow Fund Radar
            </p>
            <h1 className="text-guillotine-text text-2xl leading-snug mb-2">
                Tell us about your work once.
            </h1>
            <p className="text-guillotine-text-secondary text-sm leading-relaxed mb-8">
                We&apos;ll send you the grants, labs, and fellowships you should actually apply for, matched to you,
                not a generic list. ~3 minutes. No account required.
            </p>

            {/* Progress */}
            <div className="flex items-center gap-2 mb-8">
                {STEPS.map((label, i) => (
                    <div key={label} className="flex-1">
                        <div className={`h-1 rounded-full ${i <= step ? 'bg-guillotine-accent' : 'bg-guillotine-border'}`} />
                        <p className={`text-[11px] mt-1.5 ${i === step ? 'text-guillotine-text' : 'text-guillotine-text-secondary'}`}>
                            {label}
                        </p>
                    </div>
                ))}
            </div>

            {error && <p className="text-red-400 text-xs mb-4">{error}</p>}

            {/* Step 0 — You */}
            {step === 0 && (
                <div>
                    <Field label="Name" required>
                        <input className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
                    </Field>
                    <Field label="Email" required hint="This is how we send your matches.">
                        <input type="email" className={inputClass} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@email.com" />
                    </Field>
                    <div className="grid grid-cols-3 gap-3">
                        <Field label="City"><input className={inputClass} value={form.location_city} onChange={(e) => set('location_city', e.target.value)} placeholder="Atlanta" /></Field>
                        <Field label="State">
                            <select className={inputClass} value={form.location_region} onChange={(e) => set('location_region', e.target.value)}>
                                <option value="">Select…</option>
                                {US_STATES.map((s) => (
                                    <option key={s.code} value={`US-${s.code}`}>{s.name}</option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Country" required><input className={inputClass} value={form.location_country} onChange={(e) => set('location_country', e.target.value)} placeholder="US" /></Field>
                    </div>
                    <Field label="Career stage" required>
                        <SelectDropdown value={form.career_stage} options={CAREER_STAGE} onChange={(v) => set('career_stage', v)} placeholder="Select your stage" />
                    </Field>
                </div>
            )}

            {/* Step 1 — Your work */}
            {step === 1 && (
                <div>
                    <Field label="Formats you work in" required hint="Pick all that apply.">
                        <ChipMultiSelect options={FORMATS} selected={form.formats} onToggle={(v) => toggleIn('formats', v)} />
                    </Field>
                    <Field label="Genres / tones" hint="Comma-separated (e.g. documentary, social issue).">
                        <input className={inputClass} value={form.genres} onChange={(e) => set('genres', e.target.value)} placeholder="documentary, drama, experimental" />
                    </Field>
                    <Field label="Links to past work" hint="One per line: portfolio, Vimeo/YouTube, IG.">
                        <textarea className={`${inputClass} min-h-[80px] resize-y`} value={form.past_work_links} onChange={(e) => set('past_work_links', e.target.value)} placeholder="https://vimeo.com/…" />
                    </Field>
                    <Field label="Festivals / awards / labs so far" hint="Optional. Helps with prestige-fit.">
                        <textarea className={`${inputClass} min-h-[70px] resize-y`} value={form.track_record} onChange={(e) => set('track_record', e.target.value)} placeholder="Local fests, one regional award…" />
                    </Field>
                </div>
            )}

            {/* Step 2 — Your project */}
            {step === 2 && (
                <div>
                    <Field label="Current project logline" required hint={`${form.project_logline.length}/${LOGLINE_MAX} · our highest-signal field.`}>
                        <textarea
                            className={`${inputClass} min-h-[80px] resize-y`}
                            value={form.project_logline}
                            maxLength={LOGLINE_MAX}
                            onChange={(e) => set('project_logline', e.target.value)}
                            placeholder="One or two sentences on what your project is about."
                        />
                    </Field>
                    <Field label="Project stage" required>
                        <SelectDropdown value={form.project_stage} options={PROJECT_STAGE} onChange={(v) => set('project_stage', v)} placeholder="Where is it now?" />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Total project budget"><SelectDropdown value={form.budget_band} options={AMOUNT_BANDS.map(({ value, label }) => ({ value, label }))} onChange={(v) => set('budget_band', v)} placeholder="Range" /></Field>
                        <Field label="Amount seeking now"><SelectDropdown value={form.seeking_band} options={AMOUNT_BANDS.map(({ value, label }) => ({ value, label }))} onChange={(v) => set('seeking_band', v)} placeholder="Range" /></Field>
                    </div>
                    <Field label="What the money is for" hint="Pick all that apply.">
                        <ChipMultiSelect options={FUNDING_USE} selected={form.funding_use} onToggle={(v) => toggleIn('funding_use', v)} />
                    </Field>
                    <Field label="Do you have a fiscal sponsor?" hint="Many US grants require one. Not sure? Pick “What's that?” and we'll explain.">
                        <SelectDropdown value={form.fiscal_sponsor} options={FISCAL_SPONSOR} onChange={(v) => set('fiscal_sponsor', v)} />
                    </Field>
                    <Field label="Can you travel / relocate for labs?">
                        <Toggle checked={form.can_travel} onChange={(v) => set('can_travel', v)} label={form.can_travel ? 'Yes' : 'No'} />
                    </Field>
                </div>
            )}

            {/* Step 3 — Signals */}
            {step === 3 && (
                <div>
                    <Field label="Communities & themes your work serves" hint="Our core signal. Be specific.">
                        <textarea className={`${inputClass} min-h-[80px] resize-y`} value={form.communities_themes} onChange={(e) => set('communities_themes', e.target.value)} placeholder="e.g. Black maternal health; rural Southern communities" />
                    </Field>
                    <Field label="Brands you love / would work with" hint="Optional.">
                        <input className={inputClass} value={form.favorite_brands} onChange={(e) => set('favorite_brands', e.target.value)} placeholder="Optional" />
                    </Field>

                    <div className="mt-6 mb-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <Toggle
                            checked={form.consent_demographics}
                            onChange={(v) => set('consent_demographics', v)}
                            label="Use my identity to match me with funds for my community"
                        />
                        <p className="text-xs text-guillotine-text-secondary mt-2 leading-relaxed">
                            Optional. Used only to match you with funds that specifically support your community.
                            Never shared, never used for anything else, and you can delete it anytime by replying to any
                            email. Skip it and you&apos;ll still get matched to every fund you&apos;re eligible for.
                        </p>
                        <div className="mt-3">
                            <ChipMultiSelect
                                options={DEMOGRAPHICS}
                                selected={form.demographics}
                                onToggle={(v) => toggleIn('demographics', v)}
                                disabled={!form.consent_demographics}
                            />
                        </div>
                    </div>

                    <Field label="Anything else we should know?" hint="Optional.">
                        <textarea className={`${inputClass} min-h-[70px] resize-y`} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Optional" />
                    </Field>
                </div>
            )}

            {/* Nav */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-guillotine-border">
                <button
                    type="button"
                    onClick={back}
                    disabled={step === 0}
                    className="text-sm text-guillotine-text-secondary hover:text-guillotine-text transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                    ← Back
                </button>
                {step < STEPS.length - 1 ? (
                    <button
                        type="button"
                        onClick={next}
                        className="px-6 py-3 rounded-full border border-white/20 bg-white/[0.06] text-guillotine-text text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/40 transition-all cursor-pointer"
                    >
                        Continue
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={submit}
                        disabled={loading}
                        className="px-6 py-3 rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.06] text-guillotine-accent text-sm font-semibold tracking-wide hover:bg-guillotine-accent/12 hover:border-guillotine-accent/60 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Submitting…' : 'Get my matches'}
                    </button>
                )}
            </div>
        </div>
    );
}
