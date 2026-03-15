import { apiClient } from '../config';

export enum ReleaseType {
    IMMEDIATE = 'immediate',
    DATE = 'date',
    FUNDRAISE = 'fundraise',
    UNRELEASED = 'unreleased',
}

export interface CreateEpisodePayload {
    series_id: number;
    title: string;
    description: string;
    bunny_id?: string;
    release_type: ReleaseType;
    release_params: string;
    price: number;
    hidden: boolean;
    season?: string;
}

export interface Episode {
    id: number;
    series_id: number;
    title: string;
    description: string;
    created_at: string;
    release_type: ReleaseType;
    release_kwargs: string;
    released: boolean;
    released_ts: number | null;
    season: string | null;
    hidden: boolean;
    // Purchase fields
    price: number | null;
    currency: string;
    has_access: boolean;
    // Fundraise computed fields (only on the active fundraise episode)
    fundraise_start?: number;
    fundraise_end?: number;
    fundraise_progress?: number;
}

export interface ParsedReleaseKwargs {
    scheduled_release_ts?: number;
    fundraise_amount?: number;
}

export const parseReleaseKwargs = (kwargs: string): ParsedReleaseKwargs => {
    try {
        return JSON.parse(kwargs);
    } catch {
        return {};
    }
};

export const formatScheduledDate = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
};

export interface EpisodeStreamResponse {
    url: string;
}

export interface UpdateEpisodePayload {
    title?: string;
    description?: string;
    release_type?: ReleaseType;
    release_kwargs?: string;
    hidden?: boolean;
    season?: string;
    price?: number;
    rank?: number;
}

export const episodeService = {
    create: (payload: CreateEpisodePayload) =>
        apiClient.postFormUrlEncoded<Episode>('/episode', payload as unknown as Record<string, unknown>),

    update: (episodeId: number, payload: UpdateEpisodePayload) =>
        apiClient.put<Episode>(`/episode/${episodeId}`, payload),

    getById: (id: number) =>
        apiClient.get<Episode>(`/episode/${id}`),

    getEpisodesBySeriesId: (seriesId: number, userId: string, includeHidden = false) => {
        const params = `user_id=${userId}${includeHidden ? '&include_hidden=true' : ''}`;
        return apiClient.get<Episode[]>(`/episodes/${seriesId}?${params}`);
    },

    getEpisodePlaybackUri: (episodeId: number) =>
        apiClient.get<EpisodeStreamResponse>(`/episode/stream/${episodeId}`),
};
