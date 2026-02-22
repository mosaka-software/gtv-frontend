import { apiClient } from '../config';

export interface Profile {
    id: string;
    user_id: string;
    username: string;
    created_at: string;
}

export const profileService = {
    create: (username: string) =>
        apiClient.postWithParams<Profile>('/profiles', { username }),

    get: async (): Promise<Profile | null> => {
        try {
            return await apiClient.get<Profile>('/profiles');
        } catch {
            return null;
        }
    },
};
