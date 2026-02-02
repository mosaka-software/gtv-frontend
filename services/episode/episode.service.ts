import { apiClient } from '../config';

export interface CreateEpisodePayload {
    series_id: number;
    title: string;
    description: string;
    bunny_id?: string;
}

export interface Episode {
    id: number;
    series_id: number;
    title: string;
    description: string;
    created_at: string;
}

export interface EpisodeStreamResponse {
    url: string;
}

export const episodeService = {
    create: (payload: CreateEpisodePayload) =>
        apiClient.postFormUrlEncoded<Episode>('/episode', payload as unknown as Record<string, unknown>),

    getById: (id: number) =>
        apiClient.get<Episode>(`/episode/${id}`),

    getEpisodesBySeriesId: (seriesId: number) =>
        apiClient.get<Episode[]>(`/episodes/${seriesId}`),

    getEpisodePlaybackUri: (episodeId: number) =>
        apiClient.get<EpisodeStreamResponse>(`/episode/stream/${episodeId}`),
};
