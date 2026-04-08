import { useAuthContext } from '@/providers/AuthProvider';
import { useEpisodes } from '@/queries/useEpisodes';

export function useSeriesPage(seriesId: number) {
    const { userId } = useAuthContext();
    const { data: episodes, isLoading } = useEpisodes(seriesId, userId);

    const displayEpisodes = episodes ?? [];
    const showSkeleton = isLoading;
    const thumbnailUrl = undefined;

    return { displayEpisodes, showSkeleton, thumbnailUrl };
}
