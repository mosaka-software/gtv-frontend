import { apiClient } from './config';

/** Sow Fund Radar funding-newsletter intake. Money as {min,max} integer cents. */
export interface FundingProfilePayload {
    name: string;
    email: string;
    location_country: string;
    career_stage: string;
    project_logline: string;
    project_stage: string;
    location_city?: string;
    location_region?: string;
    formats?: string[];
    genres?: string[];
    past_work_links?: string[];
    track_record?: string;
    budget_range_cents?: { min: number | null; max: number | null } | null;
    seeking_cents?: { min: number | null; max: number | null } | null;
    funding_use?: string[];
    fiscal_sponsor?: string;
    communities_themes?: string;
    favorite_brands?: string;
    demographics?: string[];
    can_travel?: boolean;
    notes?: string;
    consent_demographics?: boolean;
}

export const fundingService = {
    /** Public survey submission. Upserts by email; returns the row id and whether the email was
     *  already confirmed (returning filmmaker updating inputs -> no re-confirmation needed). */
    submitProfile: (payload: FundingProfilePayload) =>
        apiClient.post<{ id: number; confirmed: boolean }>('/funding/profiles', payload),

    /** Double-opt-in confirmation via the tokenized link in the confirmation email. */
    confirmEmail: (email: string, token: string) =>
        apiClient.get<{ success: boolean }>(
            `/funding/profiles/confirm?e=${encodeURIComponent(email)}&t=${encodeURIComponent(token)}`,
        ),

    /** Unsubscribe via the tokenized link in the newsletter footer (PUT, no body needed). */
    unsubscribe: (email: string, token: string) =>
        apiClient.put<{ success: boolean }>(
            `/funding/profiles/unsubscribe?e=${encodeURIComponent(email)}&t=${encodeURIComponent(token)}`,
            {},
        ),
};

// ---------------------------------------------------------------------------
// Opportunities (dashboard-password admin) — the review surface
// ---------------------------------------------------------------------------

export interface FundingOpportunity {
    id: number;
    type: string;
    name: string;
    org: string | null;
    url: string | null;
    description: string | null;
    amount_cents: { min: number | null; max: number | null } | null;
    deadline_ts: number;
    recurring: string;
    eligibility: Record<string, unknown>;
    application_burden: number | null;
    prestige: number | null;
    themes: string[];
    alumni_circuit: string[];
    warm_path: string | null;
    source: string;
    verified_ts: number;
    status: string;
    created_ts: number;
}

export type FundingOpportunityUpdate = Partial<Omit<FundingOpportunity, 'id' | 'created_ts'>>;

// ---------------------------------------------------------------------------
// Matches + corrections (dashboard-password admin) — the learning loop
// ---------------------------------------------------------------------------

export interface FundingMatch {
    id: number;
    cycle: string;
    profile_id: number;
    opportunity_id: number;
    filmmaker_name: string | null;
    filmmaker_email: string | null;
    opportunity_name: string | null;
    opportunity_type: string | null;
    score: number;
    scores: Record<string, number>;
    breakdown: Record<string, number>;
    s5_justification: string | null;
    s5_model_scored: boolean;
    rubric_version: string | null;
    flags: string[];
    created_ts: number;
}

export interface FundingCorrectionPayload {
    profile_id: number;
    opportunity_id: number;
    action: 'approve' | 'reject' | 'boost' | 'pin';
    cycle?: string;
    match_id?: number;
    reason_code?: string;
    note?: string;
    score?: number;
    scores?: Record<string, number>;
    breakdown?: Record<string, number>;
    rubric_version?: string;
}

export const fundingAdminService = {
    listOpportunities: (status: string | undefined, password: string) =>
        apiClient.get<FundingOpportunity[]>(
            `/funding/opportunities${status ? `?status=${encodeURIComponent(status)}` : ''}`,
            { headers: { 'X-Dashboard-Password': password } },
        ),

    createOpportunity: (payload: Partial<FundingOpportunity>, password: string) =>
        apiClient.post<{ id: number }>('/funding/opportunities', payload, {
            headers: { 'X-Dashboard-Password': password },
        }),

    updateOpportunity: (id: number, payload: FundingOpportunityUpdate, password: string) =>
        apiClient.put<FundingOpportunity>(`/funding/opportunities/${id}`, payload, {
            headers: { 'X-Dashboard-Password': password },
        }),

    deleteOpportunity: (id: number, password: string) =>
        apiClient.delete<{ success: boolean }>(`/funding/opportunities/${id}`, {
            headers: { 'X-Dashboard-Password': password },
        }),

    listMatches: (cycle: string | undefined, password: string) =>
        apiClient.get<FundingMatch[]>(
            `/funding/matches${cycle ? `?cycle=${encodeURIComponent(cycle)}` : ''}`,
            { headers: { 'X-Dashboard-Password': password } },
        ),

    createCorrection: (payload: FundingCorrectionPayload, password: string) =>
        apiClient.post<{ id: number }>('/funding/corrections', payload, {
            headers: { 'X-Dashboard-Password': password },
        }),
};
