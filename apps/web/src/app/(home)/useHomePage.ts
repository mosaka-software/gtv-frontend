import { useAuthContext } from "@/providers/AuthProvider";
import { useAllSeries } from "@/queries/useSeries";
import { MOCK_SERIES, MOCK_THUMBNAILS } from "../(content)/series/[id]/mock-data";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export function useHomePage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const isAuthed = !!userId;

  const { data: apiSeries, isLoading: seriesLoading } = useAllSeries({
    enabled: isAuthed && !USE_MOCK,
  });

  const allSeries =
    !isAuthed || USE_MOCK ? Object.values(MOCK_SERIES) : apiSeries;

  const featured = allSeries?.[0];
  const loading = authLoading || (seriesLoading && isAuthed && !USE_MOCK);

  return { isAuthed, allSeries, featured, loading, thumbnails: MOCK_THUMBNAILS };
}
