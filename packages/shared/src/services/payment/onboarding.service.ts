import { apiClient } from '../config';

export interface ConnectAccountResponse {
    onboarding_url: string;
    stripe_account_id: string;
}

export interface ConnectStatusResponse {
    connected: boolean;
    onboarding_complete: boolean;
    charges_enabled: boolean;
    stripe_account_id?: string;
}

export interface ConnectRedirectOptions {
    return_url?: string;
    refresh_url?: string;
}

export const onboardingService = {
    createConnectedAccount: (userId: string, options?: ConnectRedirectOptions) =>
        apiClient.postWithParams<ConnectAccountResponse>('/stripe/connect', {
            user_id: userId,
            ...options,
        }),

    refreshOnboardingLink: (userId: string, options?: ConnectRedirectOptions) =>
        apiClient.postWithParams<ConnectAccountResponse>('/stripe/connect/refresh', {
            user_id: userId,
            ...options,
        }),

    getConnectStatus: (userId: string) =>
        apiClient.get<ConnectStatusResponse>(`/stripe/connect/status?user_id=${userId}`),
};
