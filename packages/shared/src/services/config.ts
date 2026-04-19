import { getSupabase } from '../lib/supabaseClient';

const BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.EXPO_PUBLIC_API_URL ??
    'https://gtv-backend-production.up.railway.app';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
    headers?: Record<string, string>;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
    const supabase = getSupabase();
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session) return {};

    // If the access token has expired or expires within 30 s, refresh it before
    // sending the request. getSession() returns the cached session without
    // refreshing it, so an expired token would reach the backend and be rejected.
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (session.expires_at && session.expires_at < nowSeconds + 30) {
        const { data: refreshed } = await supabase.auth.refreshSession();
        const freshToken = refreshed.session?.access_token;
        return freshToken ? { Authorization: `Bearer ${freshToken}` } : {};
    }

    return { Authorization: `Bearer ${session.access_token}` };
}

async function request<T>(
    method: HttpMethod,
    endpoint: string,
    data?: unknown,
    options?: RequestOptions
): Promise<T> {
    const authHeaders = await getAuthHeaders();
    const headers: Record<string, string> = {
        ...authHeaders,
        ...options?.headers,
    };
    if (data) {
        headers['Content-Type'] = 'application/json';
    }
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
        const errorBody = await response.text();
        const url = `${BASE_URL}${endpoint}`;
        console.error(`API Error: ${method} ${url} → ${response.status} ${response.statusText}`);
        console.error('Response body:', errorBody);
        throw new Error(`${response.status} ${response.statusText}: ${errorBody}`);
    }

    const text = await response.text();
    if (!text) {
        console.warn(`[apiClient] Empty response body from ${method} ${endpoint} (status ${response.status})`);
        return {} as T;
    }
    return JSON.parse(text);
}

function toQueryString(params: Record<string, unknown>): string {
    return Object.entries(params)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
        .join('&');
}

export const apiClient = {
    get: <T>(endpoint: string, options?: RequestOptions) =>
        request<T>('GET', endpoint, undefined, options),

    post: <T>(endpoint: string, data: unknown, options?: RequestOptions) =>
        request<T>('POST', endpoint, data, options),

    postWithParams: <T>(endpoint: string, params: Record<string, unknown>, options?: RequestOptions) =>
        request<T>('POST', `${endpoint}?${toQueryString(params)}`, undefined, options),

    postFormUrlEncoded: async <T>(endpoint: string, params: Record<string, unknown>): Promise<T> => {
        const authHeaders = await getAuthHeaders();
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                ...authHeaders,
            },
            body: toQueryString(params),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || response.statusText);
        }

        const text = await response.text();
        if (!text) {
            return {} as T;
        }
        return JSON.parse(text);
    },

    put: <T>(endpoint: string, data: unknown, options?: RequestOptions) =>
        request<T>('PUT', endpoint, data, options),

    delete: <T>(endpoint: string, options?: RequestOptions) =>
        request<T>('DELETE', endpoint, undefined, options),

    health: async () => {
        try {
            const response = await fetch(`${BASE_URL}/health`);
            const data = await response.json();
            return { ok: response.ok, data };
        } catch (error) {
            return { ok: false, error };
        }
    },
};
