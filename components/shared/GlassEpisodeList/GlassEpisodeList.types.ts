import type { Episode } from '@/services/episode/episode.service';

export interface GlassEpisodeListProps {
    episodes: Episode[];
    onEpisodePress: (episodeId: number) => void;
    onBuyPress: (episode: Episode) => void;
    onSharePress: (episodeId: number) => void;
}
