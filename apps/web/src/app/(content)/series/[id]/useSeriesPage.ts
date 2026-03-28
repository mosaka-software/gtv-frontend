import { useAuthContext } from '@/providers/AuthProvider';
import { useEpisodes } from '@/queries/useEpisodes';
import { MOCK_EPISODES, MOCK_THUMBNAILS } from './mock-data';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export function useSeriesPage(seriesId: string) {
    const { userId } = useAuthContext();
    const { data: episodes, isLoading } = useEpisodes(Number(seriesId), userId);

    const mockEpisodes = USE_MOCK ? (MOCK_EPISODES[seriesId] ?? []) : [];
    const displayEpisodes = episodes ?? mockEpisodes;
    const showSkeleton = isLoading && !USE_MOCK;
    const thumbnailUrl = MOCK_THUMBNAILS[seriesId];

    return { displayEpisodes, showSkeleton, thumbnailUrl };
}
