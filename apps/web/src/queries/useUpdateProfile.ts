'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService } from '@guillotine/shared';
import type { UpdateProfilePayload } from '@guillotine/shared';

export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdateProfilePayload) => profileService.update(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
    });
}
