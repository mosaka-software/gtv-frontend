import { apiClient } from '../config';

export interface Profile {
    id: string;
    user_id: string;
    username: string;
    created_at: string;
}

export const profileService = {
    create: () =>
        apiClient.postWithParams<Profile>('/profiles', {}),

    get: async (): Promise<Profile | null> => {
        try {
            return await apiClient.get<Profile>('/profiles');
        } catch {
            return null;
        }
    },

    update: (data: Partial<Pick<Profile, 'username'>>) =>
        apiClient.put<Profile>('/profiles', data),
};
