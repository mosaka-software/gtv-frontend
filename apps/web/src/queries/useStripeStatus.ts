'use client';

import { useQuery } from '@tanstack/react-query';
import { onboardingService } from '@guillotine/shared';
import type { ConnectStatusResponse } from '@guillotine/shared';

export function useStripeStatus(userId: string | null) {
    return useQuery<ConnectStatusResponse>({
        queryKey: ['stripe', 'status', userId],
        queryFn: () => onboardingService.getConnectStatus(userId!),
        enabled: !!userId,
    });
}
