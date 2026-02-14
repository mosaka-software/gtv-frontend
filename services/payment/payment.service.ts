import { apiClient } from '../config';

// Content types for purchases
export type ContentType = 'episode' | 'film' | 'merch' | 'digital_asset' | 'event_ticket';

export interface CreateCheckoutSessionPayload {
    customer_id: number;
    creator_id: number;
    series_id: number;
    content_id: number;
    content_type: ContentType;
    title: string;
    price: number;
    currency: string;
}

export interface CheckoutSessionResponse {
    checkout_url: string;
    session_id: string;
}

export const paymentService = {
    createCheckoutSession: async (
        payload: CreateCheckoutSessionPayload
    ): Promise<CheckoutSessionResponse> => {
        return apiClient.postWithParams<CheckoutSessionResponse>('/checkout/create-session', payload);
    },
};
