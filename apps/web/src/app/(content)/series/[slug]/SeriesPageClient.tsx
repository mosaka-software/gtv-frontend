'use client';

import type { Series } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesHero } from '@/components/series/SeriesHero';
import { EpisodeList } from '@/components/series/EpisodeList';
import { AppDownloadBanner } from '@/components/shared/AppDownloadBanner';
import { Skeleton } from '@/components/shared/Skeleton';
import { useSeriesPage } from './useSeriesPage';
import { styles } from './SeriesPage.styles';

interface SeriesPageClientProps {
    series: Series;
}

export function SeriesPageClient({ series }: SeriesPageClientProps) {
    const { displayEpisodes, showSkeleton, thumbnailUrl } = useSeriesPage(series.id);

    return (
        <AppShell heroMode>
            <SeriesHero series={series} thumbnailUrl={thumbnailUrl} />

            <section className={styles.section}>
                <h2 className={styles.episodeHeading}>Episodes</h2>

                {showSkeleton ? (
                    <div className={styles.skeletonList}>
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className={styles.skeletonItem} />
                        ))}
                    </div>
                ) : (
                    <EpisodeList
                        episodes={displayEpisodes}
                        seriesSlug={series.slug}
                    />
                )}

                <div className={styles.downloadBanner}>
                    <AppDownloadBanner />
                </div>
            </section>
        </AppShell>
    );
}
