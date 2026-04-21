"use client";

import { Suspense } from "react";
import { ContentShelf } from "@/components/home/ContentShelf";
import { HomeHero } from "@/components/home/HomeHero";
import { SeriesCard } from "@/components/home/SeriesCard";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/shared/Skeleton";
import { useHomePage } from "./useHomePage";
import { styles } from "./HomePage.styles";

export default function HomePage() {
  return (
    <Suspense>
      <HomePageContent />
    </Suspense>
  );
}

function HomePageContent() {
  const { allSeries, seriesList, filmList, featured, loading, thumbnails, searchQuery, filteredSeries } = useHomePage();

  const isSearching = !!searchQuery;

  return (
    <AppShell heroMode>
      {loading ? (
        <>
          <div className={styles.heroSkeleton} />
          <div className={styles.shelfSkeleton}>
            <Skeleton className="h-8 w-40 mb-6" />
            <div className="flex gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className={styles.cardSkeleton} />
              ))}
            </div>
          </div>
        </>
      ) : isSearching ? (
        <div className={styles.searchResults}>
          <ContentShelf title={`Results for "${searchQuery}"`}>
            {filteredSeries && filteredSeries.length > 0 ? (
              filteredSeries.map((series) => (
                <SeriesCard
                  key={series.id}
                  series={series}
                  variant="poster"
                  thumbnailUrl={thumbnails[String(series.id)]}
                />
              ))
            ) : (
              <p className={styles.emptyText}>No results found.</p>
            )}
          </ContentShelf>
        </div>
      ) : (
        <>
          <div>
            {featured && (
              <HomeHero
                series={featured}
                thumbnailUrl={thumbnails[String(featured.id)]}
              />
            )}

            {seriesList.length > 0 && (
              <ContentShelf title="Series">
                {seriesList.map((series) => (
                  <SeriesCard
                    key={series.id}
                    series={series}
                    variant="poster"
                    thumbnailUrl={thumbnails[String(series.id)]}
                  />
                ))}
              </ContentShelf>
            )}

            {filmList.length > 0 && (
              <ContentShelf title="Film">
                {filmList.map((series) => (
                  <SeriesCard
                    key={series.id}
                    series={series}
                    variant="poster"
                    thumbnailUrl={thumbnails[String(series.id)]}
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
                    thumbnailUrl={thumbnails[String(series.id)]}
                  />
                ))}
              </ContentShelf>
            )}

            {allSeries && allSeries.length === 0 && (
              <p className={styles.emptyText}>No content available yet.</p>
            )}
          </div>
        </>
      )}

    </AppShell>
  );
}
