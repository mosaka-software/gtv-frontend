'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService } from '@guillotine/shared';

export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { username: string }) => profileService.update(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
    });
}
