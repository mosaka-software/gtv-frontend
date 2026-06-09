import { apiClient } from '../config';

export type ContentType = 'episode' | 'film' | 'merch' | 'digital_asset' | 'event_ticket' | 'contribution';

// Stripe US standard pricing per successful card charge. Mirrors the constants
// in the backend (`routes/stripe.py`). If you change one, change both — the
// formula must agree end-to-end or the platform balance won't net zero.
const STRIPE_FEE_PERCENT = 0.029;
const STRIPE_FEE_FIXED_CENTS = 30;

/**
 * Surcharge added on top of the creator's price to cover Stripe's processing
 * fee. Keeps Dory and the creator both whole: the patron is charged
 * `priceCents + surcharge`, the creator receives `priceCents`, and Dory's
 * application fee covers Stripe's processing fee exactly.
 *
 * See backend `_processing_fee_surcharge_cents` for the derivation. Example:
 * on a $10 contribution, surcharge ≈ $0.61, patron pays $10.61.
 */
export function processingFeeSurchargeCents(priceCents: number): number {
    return Math.ceil(
        (priceCents * STRIPE_FEE_PERCENT + STRIPE_FEE_FIXED_CENTS) /
            (1 - STRIPE_FEE_PERCENT),
    );
}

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
