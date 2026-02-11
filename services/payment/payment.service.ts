import { apiClient } from '../config';

// Content types for purchases
export type ContentType = 'episode' | 'film' | 'merch' | 'digital_asset' | 'event_ticket';

export interface CreateCheckoutSessionPayload {
    series_creator_id: number;
    user_id: number;
    content_id: number;
    content_title: string;
    series_id: number;
    content_type: ContentType;
    price: number;
    currency: string;
}

export interface CheckoutSessionResponse {
    url: string;
    session_id: string;
}

// Mock checkout URL for development
const MOCK_CHECKOUT_URL = 'https://checkout.stripe.com/c/pay/cs_test_mock';

const mockCreateCheckoutSession = async (
    payload: CreateCheckoutSessionPayload
): Promise<CheckoutSessionResponse> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Log payload for debugging
    console.log('Mock checkout payload:', payload);

    // Return mock checkout URL
    return {
        url: MOCK_CHECKOUT_URL,
        session_id: `cs_test_${payload.content_type}_${payload.content_id}_${Date.now()}`,
    };
};

// Set to false when the backend checkout endpoint is ready
const USE_MOCK_PAYMENT = true;

export const paymentService = {
    createCheckoutSession: async (
        payload: CreateCheckoutSessionPayload
    ): Promise<CheckoutSessionResponse> => {
        if (USE_MOCK_PAYMENT) {
            return mockCreateCheckoutSession(payload);
        }
        return apiClient.post<CheckoutSessionResponse>('/checkout/create-session', payload);
    },
};
