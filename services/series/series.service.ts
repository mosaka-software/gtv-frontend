import { apiClient } from '../config';

export interface CreateSeriesPayload {
    owner_id: string;
    title: string;
    description: string;
}

export interface Series {
    id: number;
    owner_id: string;
    title: string;
    description: string;
    created_at: string;
}

export const seriesService = {
    create: (payload: CreateSeriesPayload) =>
        apiClient.post<Series>('/series', payload),

    getById: (id: number) =>
        apiClient.get<Series>(`/series/${id}`),

    getByOwnerId: (ownerId: number) =>
        apiClient.get<Series[]>(`/series/${ownerId}`),
};
