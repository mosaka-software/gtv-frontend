"use client";

import { AuthOverlay } from "@/components/home/AuthOverlay";
import { ContentShelf } from "@/components/home/ContentShelf";
import { HomeHero } from "@/components/home/HomeHero";
import { SeriesCard } from "@/components/home/SeriesCard";
import { AppShell } from "@/components/layout/AppShell";
import { AppDownloadBanner } from "@/components/shared/AppDownloadBanner";
import { Skeleton } from "@/components/shared/Skeleton";
import { useAuthContext } from "@/providers/AuthProvider";
import { useAllSeries } from "@/queries/useSeries";
import { MOCK_SERIES, MOCK_THUMBNAILS } from "./series/[id]/mock-data";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export default function HomePage() {
  const { userId, isLoading: authLoading } = useAuthContext();
  const isAuthed = !!userId;

  // Fetch real data only when authenticated and not using mock
  const { data: apiSeries, isLoading: seriesLoading } = useAllSeries({
    enabled: isAuthed && !USE_MOCK,
  });

  // Unauthed always sees mock; authed sees mock if USE_MOCK, otherwise API data
  const allSeries =
    !isAuthed || USE_MOCK ? Object.values(MOCK_SERIES) : apiSeries;

  console.log("isAuthed", isAuthed);
  console.log("USE_MOCK", USE_MOCK);
  console.log("allSeries", allSeries);

  const featured = allSeries?.[0];
  const loading = authLoading || (seriesLoading && isAuthed && !USE_MOCK);

  return (
    <AppShell heroMode>
      {loading ? (
        <>
          <div className="h-[85vh] md:h-[90vh] bg-guillotine-bg-secondary animate-pulse" />
          <div className="px-5 md:px-10 py-10">
            <Skeleton className="h-8 w-40 mb-6" />
            <div className="flex gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton
                  key={i}
                  className="w-[160px] md:w-[200px] aspect-[2/3] shrink-0 rounded-xl"
                />
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {!isAuthed && <AuthOverlay />}

          <div
            className={
              !isAuthed ? "blur-sm pointer-events-none select-none" : undefined
            }
          >
            {featured && (
              <HomeHero
                series={featured}
                thumbnailUrl={MOCK_THUMBNAILS[String(featured.id)]}
              />
            )}

            {allSeries && allSeries.length > 0 && (
              <ContentShelf title="All Series">
                {allSeries.map((series) => (
                  <SeriesCard
                    key={series.id}
                    series={series}
                    variant="poster"
                    thumbnailUrl={MOCK_THUMBNAILS[String(series.id)]}
                  />
                ))}
              </ContentShelf>
            )}

            {allSeries && allSeries.length >= 2 && (
              <ContentShelf title="Explore">
                {allSeries.map((series) => (
                  <SeriesCard
                    key={series.id}
                    series={series}
                    variant="landscape"
                    thumbnailUrl={MOCK_THUMBNAILS[String(series.id)]}
                  />
                ))}
              </ContentShelf>
            )}

            {allSeries && allSeries.length === 0 && (
              <p className="text-guillotine-text-secondary text-center py-16">
                No series available yet.
              </p>
            )}
          </div>
        </>
      )}

      <section className="max-w-2xl mx-auto px-4 pb-16">
        <AppDownloadBanner />
      </section>
    </AppShell>
  );
}
