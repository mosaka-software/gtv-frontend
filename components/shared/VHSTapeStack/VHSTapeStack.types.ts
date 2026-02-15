import type { Episode } from '@/services/episode/episode.service';

export interface VHSTapeStackProps {
    episodes: Episode[];
    onEpisodePress: (episodeId: number) => void;
}
