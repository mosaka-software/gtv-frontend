'use client';

import type { Series } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesHero } from '@/components/series/SeriesHero';
import { EpisodeList } from '@/components/series/EpisodeList';
import { AppDownloadBanner } from '@/components/shared/AppDownloadBanner';
import { useEpisodes } from '@/queries/useEpisodes';
import { useAuthContext } from '@/providers/AuthProvider';
import { Skeleton } from '@/components/shared/Skeleton';
import { MOCK_EPISODES, MOCK_THUMBNAILS } from './mock-data';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

interface SeriesPageClientProps {
    series: Series;
    seriesId: string;
}

export function SeriesPageClient({ series, seriesId }: SeriesPageClientProps) {
    const { userId } = useAuthContext();
    const { data: episodes, isLoading } = useEpisodes(Number(seriesId), userId);

    const mockEpisodes = USE_MOCK ? (MOCK_EPISODES[seriesId] ?? []) : [];
    const displayEpisodes = episodes ?? mockEpisodes;
    const showSkeleton = isLoading && !USE_MOCK;

    return (
        <AppShell heroMode>
            <SeriesHero series={series} thumbnailUrl={MOCK_THUMBNAILS[seriesId]} />

            <section className="max-w-[1400px] mx-auto px-5 md:px-10 pb-16">
                <h2 className="text-lg font-medium text-guillotine-text-secondary mb-4">
                    Episodes
                </h2>

                {showSkeleton ? (
                    <div className="space-y-2 md:space-y-3">
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-24 rounded-xl" />
                        ))}
                    </div>
                ) : (
                    <EpisodeList
                        episodes={displayEpisodes}
                        seriesId={Number(seriesId)}
                    />
                )}

                <div className="mt-12 max-w-xl mx-auto">
                    <AppDownloadBanner />
                </div>
            </section>
        </AppShell>
    );
}
