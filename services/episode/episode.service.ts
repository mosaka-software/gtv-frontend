import { apiClient } from '../config';

export interface CreateEpisodePayload {
    series_id: number;
    title: string;
    description: string;
    video_guid?: string;
}

export interface Episode {
    id: number;
    series_id: number;
    title: string;
    description: string;
    created_at: string;
}

export const episodeService = {
    create: (payload: CreateEpisodePayload) =>
        apiClient.postWithParams<Episode>('/episode', payload as unknown as Record<string, unknown>),

    getById: (id: number) =>
        apiClient.get<Episode>(`/episode/${id}`),

    getEpisodesBySeriesId: (seriesId: number) =>
        apiClient.get<Episode[]>(`/episodes/${seriesId}`),
};
