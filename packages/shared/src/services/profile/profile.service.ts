import { apiClient } from '../config';

export type SocialLinks = {
    instagram?: string;
    twitter?: string;
    vimeo?: string;
    youtube?: string;
    imdb?: string;
    substack?: string;
    website?: string;
};

export type ProfileSection = {
    type: 'bio' | 'work' | 'links';
    visible: boolean;
};

export interface Profile {
    id: string;
    user_id: string;
    username: string | null;
    created_at: string;
    bio?: string | null;
    avatar_url?: string | null;
    social_links?: SocialLinks;
    profile_sections?: ProfileSection[];
}

export interface PublicSeriesItem {
    id: number;
    title: string;
    slug: string | null;
    description: string;
    template: string | null;
    cover_url: string | null;
    status: string;
}

export interface PublicProfile {
    username: string;
    bio: string | null;
    avatar_url: string | null;
    social_links: SocialLinks;
    profile_sections: ProfileSection[];
    series: PublicSeriesItem[];
}

export type UpdateProfilePayload = Partial<Pick<Profile, 'username' | 'bio' | 'avatar_url' | 'social_links' | 'profile_sections'>>;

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

    update: (data: UpdateProfilePayload) =>
        apiClient.put<Profile>('/profiles', data),

    getPublic: async (username: string): Promise<PublicProfile | null> => {
        try {
            return await apiClient.get<PublicProfile>(`/profiles/public/${username}`);
        } catch {
            return null;
        }
    },

    getPublicByOwner: async (userId: string): Promise<PublicProfile | null> => {
        try {
            return await apiClient.get<PublicProfile>(`/profiles/by-owner/${userId}`);
        } catch {
            return null;
        }
    },
};
