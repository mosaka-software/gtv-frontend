import { apiClient } from "../config";

export interface CreateSeriesPayload {
  title: string;
  description: string;
  slug: string;
}

export interface Series {
  id: number;
  owner_id: string;
  title: string;
  description: string;
  slug: string;
  status: string;
  fundraise_baseline: number | null;
  created_ts: string;
  seasons: string;
}

export interface UpdateSeriesPayload {
  title?: string;
  description?: string;
  seasons?: string;
  status?: string;
}

export interface SeriesDisplay {
  series_id: number;
  cover_url: string | null;
  template: string | null;
  page_config: Record<string, unknown> | null;
}

export const parseSeasons = (seasons: string): string[] => {
  try {
    const parsed = JSON.parse(seasons);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const seriesService = {
  create: (payload: CreateSeriesPayload) =>
    apiClient.post<Series>("/series", payload),

  update: (seriesId: number, payload: UpdateSeriesPayload) =>
    apiClient.put<Series>(`/series/${seriesId}`, payload),

  delete: (seriesId: number) =>
    apiClient.put<Series>(`/series/${seriesId}`, { status: 'removed' }),

  getAll: () => apiClient.get<Series[]>("/series"),

  getById: (id: string | number) =>
    apiClient.get<Series>(`/series/by-id/${id}`),

  getBySlug: (slug: string) =>
    apiClient.get<Series>(`/series/by-slug/${slug}`),

  getByOwnerId: (ownerId: string) =>
    apiClient.get<Series[]>(`/series/${ownerId}`),

  getDisplay: (seriesId: number) =>
    apiClient.get<SeriesDisplay>(`/series/${seriesId}/display`),

  updateDisplay: (seriesId: number, payload: Partial<SeriesDisplay>) =>
    apiClient.put<SeriesDisplay>(`/series/${seriesId}/display`, payload),
};
