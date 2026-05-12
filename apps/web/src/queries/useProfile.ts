'use client';

import { useQuery } from '@tanstack/react-query';
import { profileService } from '@guillotine/shared';
import type { Profile } from '@guillotine/shared';

export function useProfile({ enabled = true }: { enabled?: boolean } = {}) {
    return useQuery<Profile | null>({
        queryKey: ['profile'],
        queryFn: () => profileService.get(),
        enabled,
    });
}
