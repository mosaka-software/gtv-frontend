'use client';

import { useQuery } from '@tanstack/react-query';
import { profileService } from '@guillotine/shared';
import type { Profile } from '@guillotine/shared';

export function useProfile() {
    return useQuery<Profile | null>({
        queryKey: ['profile'],
        queryFn: () => profileService.get(),
    });
}
