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
    /** Public survey submission. Upserts by email; returns the row id. */
    submitProfile: (payload: FundingProfilePayload) =>
        apiClient.post<{ id: number }>('/funding/profiles', payload),

    /** Double-opt-in confirmation via the tokenized link in the confirmation email. */
    confirmEmail: (email: string, token: string) =>
        apiClient.get<{ success: boolean }>(
            `/funding/profiles/confirm?e=${encodeURIComponent(email)}&t=${encodeURIComponent(token)}`,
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
};
