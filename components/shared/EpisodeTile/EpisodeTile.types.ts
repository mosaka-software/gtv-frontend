import type { ReleaseType } from '@/services/episode/episode.service';

export interface EpisodeTileProps {
    id: number;
    title: string;
    description: string;
    onPress?: (id: number) => void;
    released: boolean;
    releasedTs?: number | null;
    releaseType: ReleaseType;
    releaseKwargs?: string;
    index?: number;
}
