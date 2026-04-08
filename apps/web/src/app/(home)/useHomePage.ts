import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthContext } from "@/providers/AuthProvider";
import { useAllSeries } from "@/queries/useSeries";
import { MOCK_SERIES, MOCK_THUMBNAILS } from "../(content)/series/[slug]/mock-data";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export function useHomePage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const isAuthed = !!userId;
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("q") ?? "";

  const { data: apiSeries, isLoading: seriesLoading } = useAllSeries({
    enabled: isAuthed && !USE_MOCK,
  });

  const allSeries =
    !isAuthed || USE_MOCK ? Object.values(MOCK_SERIES) : apiSeries;

  const filteredSeries = useMemo(() => {
    if (!searchQuery || !allSeries) return null;
    const q = searchQuery.toLowerCase();
    return allSeries.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }, [searchQuery, allSeries]);

  const featured = allSeries?.[0];
  const loading = authLoading || (seriesLoading && isAuthed && !USE_MOCK);

  return {
    isAuthed,
    allSeries,
    featured,
    loading,
    thumbnails: MOCK_THUMBNAILS,
    searchQuery,
    filteredSeries,
  };
}
