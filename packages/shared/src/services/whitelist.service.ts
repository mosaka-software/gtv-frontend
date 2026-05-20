import { apiClient } from './config';

export interface WhitelistEntry {
    id: number;
    email: string;
    user_id: string | null;
    created_ts: number;
}

export interface WaitlistEntry {
    id: number;
    email: string;
    created_ts: number;
    variant: string | null;
}

export const whitelistService = {
    check: () =>
        apiClient.get<{ whitelisted: boolean }>('/whitelist/check'),

    joinWaitlist: (email: string, variant?: string) =>
        apiClient.post<{ success: boolean }>('/waitlist', { email, ...(variant ? { variant } : {}) }),
};

export const whitelistAdminService = {
    getWhitelist: (password: string) =>
        apiClient.get<WhitelistEntry[]>('/whitelist', {
            headers: { 'X-Dashboard-Password': password },
        }),

    addToWhitelist: (email: string, password: string) =>
        apiClient.post<{ success: boolean }>('/whitelist', { email }, {
            headers: { 'X-Dashboard-Password': password },
        }),

    removeFromWhitelist: (email: string, password: string) =>
        apiClient.delete<{ success: boolean }>(`/whitelist/${encodeURIComponent(email)}`, {
            headers: { 'X-Dashboard-Password': password },
        }),

    getWaitlist: (password: string) =>
        apiClient.get<WaitlistEntry[]>('/waitlist', {
            headers: { 'X-Dashboard-Password': password },
        }),
};
