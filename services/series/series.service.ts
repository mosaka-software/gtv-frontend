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
}

export const seriesService = {
  create: (payload: CreateSeriesPayload) =>
    apiClient.postFormUrlEncoded<Series>(
      "/series",
      payload as unknown as Record<string, unknown>,
    ),

  getAll: () => apiClient.get<Series[]>("/series"),

  getById: (id: string) => apiClient.get<Series>(`/series/${id}`),

  getByOwnerId: (ownerId: string) =>
    apiClient.get<Series[]>(`/series/${ownerId}`),
};
