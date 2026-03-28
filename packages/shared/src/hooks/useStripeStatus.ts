import { useCallback, useEffect, useState } from 'react';
import { onboardingService } from '../services';
import type { ConnectStatusResponse } from '../services';
import { useAuth } from './useAuth';

export function useStripeStatus() {
    const { userId } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [status, setStatus] = useState<ConnectStatusResponse | null>(null);

    const refetch = useCallback(async () => {
        if (!userId) return;
        try {
            const result = await onboardingService.getConnectStatus(userId);
            setStatus(result);
        } catch (err) {
            console.error('Failed to check Stripe status:', err);
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return {
        isLoading,
        status,
        canAcceptPayments: status?.charges_enabled === true,
        refetch,
    };
}
