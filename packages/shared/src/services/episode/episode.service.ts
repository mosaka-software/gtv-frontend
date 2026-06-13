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
    release_params: Record<string, unknown>;
    price: number;
    currency: string;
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
    price: number | null;
    currency: string;
    has_access: boolean | null;
    fundraise_start?: number;
    fundraise_end?: number;
    fundraise_progress?: number;
    /** Cents raised toward this episode's fundraise chunk (clamped to [0, fundraise_amount]). */
    fundraise_raised?: number;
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
        apiClient.post<Episode>('/episode', payload),

    update: (episodeId: number, payload: UpdateEpisodePayload) =>
        apiClient.put<Episode>(`/episode/${episodeId}`, payload),

    delete: (episodeId: number) =>
        apiClient.delete<void>(`/episode/${episodeId}`),

    getById: (id: number) =>
        apiClient.get<Episode>(`/episode/${id}`),

    getEpisodesBySeriesId: (seriesId: number, userId: string | null, includeHidden = false) => {
        const params = new URLSearchParams();
        if (userId) params.set('user_id', userId);
        if (includeHidden) params.set('include_hidden', 'true');
        const qs = params.toString();
        return apiClient.get<Episode[]>(`/episodes/${seriesId}${qs ? `?${qs}` : ''}`);
    },

    getEpisodePlaybackUri: (episodeId: number) =>
        apiClient.get<EpisodeStreamResponse>(`/episode/stream/${episodeId}`),
};
