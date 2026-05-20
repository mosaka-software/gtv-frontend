import { apiClient } from '../config';

export interface RecentError {
    id: number;
    error_type: string;
    error_message: string;
    endpoint: string | null;
    user_id: string | null;
    created_ts: number;
}

export interface UserMetricsResponse {
    dau: number;
    wau: number;
    mau: number;
    total_users: number;
    monthly_growth_pct: number | null;
    d1_retention_pct: number | null;
    d7_retention_pct: number | null;
    d30_retention_pct: number | null;
    m1_retention_pct: number | null;
}

export interface SystemMetricsResponse {
    total_events_24h: number;
    total_errors_24h: number;
    total_errors_7d: number;
    error_rate_pct: number;
    recent_errors: RecentError[];
}

export interface RevenueMetricsResponse {
    total_revenue_cents: number;
    total_transactions: number;
    total_customers: number;
    avg_contract_value_cents: number;
    mrr_cents: number;
    arr_cents: number;
    current_month_revenue_cents: number;
    prev_month_revenue_cents: number;
    monthly_growth_pct: number | null;
}

function authHeader(password: string): Record<string, string> {
    return { 'X-Dashboard-Password': password };
}

export const analyticsDashboardService = {
    getUserMetrics: (password: string) =>
        apiClient.get<UserMetricsResponse>('/analytics/dashboard/users', {
            headers: authHeader(password),
        }),

    getSystemMetrics: (password: string) =>
        apiClient.get<SystemMetricsResponse>('/analytics/dashboard/system', {
            headers: authHeader(password),
        }),

    getRevenueMetrics: (password: string) =>
        apiClient.get<RevenueMetricsResponse>('/analytics/dashboard/revenue', {
            headers: authHeader(password),
        }),
};
