import { useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import { seriesService, analyticsService } from "@guillotine/shared";
import { useAuthContext } from "@/providers/AuthProvider";
import { useAllSeries } from "@/queries/useSeries";
import { MOCK_SERIES, MOCK_THUMBNAILS } from "../(content)/series/[slug]/mock-data";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export function useHomePage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const isAuthed = !!userId;
  const searchParams = useSearchParams();

  useEffect(() => {
    analyticsService.track('page_view', { page: '/' }, userId);
  }, [userId]);
  const searchQuery = searchParams.get("q") ?? "";

  const { data: apiSeries, isLoading: seriesLoading } = useAllSeries({
    enabled: !USE_MOCK,
  });

  const allSeries = USE_MOCK ? Object.values(MOCK_SERIES) : apiSeries;

  // Fetch display record for each series in parallel to get cover_url thumbnails
  const displayQueries = useQueries({
    queries: (!USE_MOCK && allSeries ? allSeries : []).map((s) => ({
      queryKey: ["series-display", s.id],
      queryFn: () => seriesService.getDisplay(s.id).catch(() => null),
      staleTime: 60_000,
    })),
  });

  const thumbnails = useMemo<Record<string, string>>(() => {
    if (USE_MOCK) return MOCK_THUMBNAILS;
    const map: Record<string, string> = {};
    displayQueries.forEach((q, i) => {
      const series = allSeries?.[i];
      if (series && q.data?.cover_url) {
        map[String(series.id)] = q.data.cover_url;
      }
    });
    return map;
  }, [displayQueries, allSeries]);

  const templates = useMemo<Record<string, string | null>>(() => {
    const map: Record<string, string | null> = {};
    displayQueries.forEach((q, i) => {
      const series = allSeries?.[i];
      if (series) {
        map[String(series.id)] = q.data?.template ?? null;
      }
    });
    return map;
  }, [displayQueries, allSeries]);

  const filteredSeries = useMemo(() => {
    if (!searchQuery || !allSeries) return null;
    const q = searchQuery.toLowerCase();
    return allSeries.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }, [searchQuery, allSeries]);

  const seriesList = useMemo(
    () => allSeries?.filter((s) => templates[String(s.id)] !== 'film') ?? [],
    [allSeries, templates]
  );

  const filmList = useMemo(
    () => allSeries?.filter((s) => templates[String(s.id)] === 'film') ?? [],
    [allSeries, templates]
  );

  const featured = allSeries?.[0];
  const loading = authLoading || (seriesLoading && !USE_MOCK);

  return {
    isAuthed,
    allSeries,
    seriesList,
    filmList,
    featured,
    loading,
    thumbnails,
    searchQuery,
    filteredSeries,
  };
}
