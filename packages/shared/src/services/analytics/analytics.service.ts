const BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.EXPO_PUBLIC_API_URL ??
    'https://gtv-backend-production.up.railway.app';

function getSessionId(): string {
    if (typeof window === 'undefined') return 'ssr';
    const key = 'gtv_session_id';
    let id = sessionStorage.getItem(key);
    if (!id) {
        id = crypto.randomUUID();
        sessionStorage.setItem(key, id);
    }
    return id;
}

function post(endpoint: string, payload: unknown): void {
    // Fire-and-forget: never throws, never blocks the caller
    fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    }).catch(() => {});
}

export const analyticsService = {
    track(
        eventType: string,
        properties?: Record<string, unknown>,
        userId?: string | null,
    ): void {
        post('/analytics/events', {
            event_type: eventType,
            user_id: userId ?? null,
            session_id: getSessionId(),
            properties: properties ?? {},
        });
    },

    trackError(
        errorType: string,
        message: string,
        extra?: { stack?: string; endpoint?: string; userId?: string | null },
    ): void {
        post('/analytics/errors', {
            error_type: errorType,
            error_message: message,
            stack_trace: extra?.stack ?? null,
            endpoint: extra?.endpoint ?? null,
            user_id: extra?.userId ?? null,
            properties: {},
        });
    },
};
