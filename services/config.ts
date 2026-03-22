import { supabase } from '@/lib/supabaseClient';

// const BASE_URL = __DEV__
//     ? 'http://192.168.1.51:5001'
//     : 'https://guillotine-api-production.up.railway.app';

const BASE_URL = 'https://guillotine-api-production.up.railway.app';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
    headers?: Record<string, string>;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
    method: HttpMethod,
    endpoint: string,
    data?: unknown,
    options?: RequestOptions
): Promise<T> {
    const authHeaders = await getAuthHeaders();
    console.log('[API] Auth token present:', !!authHeaders.Authorization);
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

    return response.json();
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
            console.log('=== HEALTH CHECK ===');
            console.log('Status:', response.ok ? 'OK' : 'FAILED');
            console.log('Response:', data);
            return { ok: response.ok, data };
        } catch (error) {
            console.log('=== HEALTH CHECK ===');
            console.log('Status: FAILED');
            console.log('Error:', error);
            return { ok: false, error };
        }
    },
};
