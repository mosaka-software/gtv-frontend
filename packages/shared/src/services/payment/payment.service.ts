import { apiClient } from '../config';

export type ContentType = 'episode' | 'film' | 'merch' | 'digital_asset' | 'event_ticket' | 'contribution';

export interface CreateCheckoutSessionPayload {
    customer_id: string;
    creator_id: string;
    series_id: number;
    content_id: number;
    content_type: ContentType;
    title: string;
    price: number;
    currency: string;
    success_url?: string;
    cancel_url?: string;
}

export interface CreateGuestCheckoutSessionPayload {
    guest_id: string;
    creator_id: string;
    series_id: number;
    content_id: number;
    content_type: ContentType;
    title: string;
    price: number;
    currency: string;
    success_url?: string;
    cancel_url?: string;
}

export interface CheckoutSessionResponse {
    checkout_url: string;
    session_id: string;
}

export const paymentService = {
    createCheckoutSession: async (
        payload: CreateCheckoutSessionPayload
    ): Promise<CheckoutSessionResponse> => {
        return apiClient.postWithParams<CheckoutSessionResponse>('/checkout/create-session', payload as unknown as Record<string, unknown>);
    },

    createGuestCheckoutSession: async (
        payload: CreateGuestCheckoutSessionPayload
    ): Promise<CheckoutSessionResponse> => {
        return apiClient.postWithParams<CheckoutSessionResponse>('/checkout/create-guest-session', payload as unknown as Record<string, unknown>);
    },
};
