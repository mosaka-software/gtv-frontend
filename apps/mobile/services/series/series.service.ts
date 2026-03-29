import { apiClient } from "../config";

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
  seasons: string; // JSON-encoded string array, e.g. '["Season 1", "Season 2"]'
}

export interface UpdateSeriesPayload {
  title?: string;
  description?: string;
  seasons?: string; // JSON-encoded string array
}

export const parseSeasons = (seasons: string): string[] => {
  try {
    return JSON.parse(seasons);
  } catch {
    return [];
  }
};

export const seriesService = {
  create: (payload: CreateSeriesPayload) =>
    apiClient.postFormUrlEncoded<Series>(
      "/series",
      payload as unknown as Record<string, unknown>,
    ),

  update: (seriesId: number, payload: UpdateSeriesPayload) =>
    apiClient.put<Series>(`/series/${seriesId}`, payload),

  getAll: () => apiClient.get<Series[]>("/series"),

  getById: (id: string) => apiClient.get<Series>(`/series/${id}`),

  getByOwnerId: (ownerId: string) =>
    apiClient.get<Series[]>(`/series/${ownerId}`),
};
