'use client';

import { useAuth } from './useAuth';
import { analyticsService } from '../services/analytics/analytics.service';

export function useAnalytics() {
    const { userId } = useAuth();

    return {
        track: (eventType: string, properties?: Record<string, unknown>) =>
            analyticsService.track(eventType, properties, userId),
        trackError: (errorType: string, message: string, extra?: { stack?: string; endpoint?: string }) =>
            analyticsService.trackError(errorType, message, { ...extra, userId }),
    };
}
