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
    // fundraising_goal: number; // TODO: uncomment when backend ready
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
    // Purchase fields
    price: number | null;
    currency: string;
    has_access: boolean;
}

export interface ParsedReleaseKwargs {
    scheduled_release_ts?: number;
    fundraising_goal?: number;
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

export const episodeService = {
    create: (payload: CreateEpisodePayload) =>
        apiClient.postFormUrlEncoded<Episode>('/episode', payload as unknown as Record<string, unknown>),

    getById: (id: number) =>
        apiClient.get<Episode>(`/episode/${id}`),

    getEpisodesBySeriesId: (seriesId: number, userId: string) =>
        apiClient.get<Episode[]>(`/episodes/${seriesId}?user_id=${userId}`),

    getEpisodePlaybackUri: (episodeId: number) =>
        apiClient.get<EpisodeStreamResponse>(`/episode/stream/${episodeId}`),
};
