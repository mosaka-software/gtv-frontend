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
