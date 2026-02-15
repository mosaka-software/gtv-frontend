import type { ReleaseType } from '@/services/episode/episode.service';

export interface EpisodeTileProps {
    id: number;
    title: string;
    description: string;
    onPress?: (id: number) => void;
    onBuyPress?: () => void;
    released: boolean;
    releasedTs?: number | null;
    releaseType: ReleaseType;
    releaseKwargs?: string;
    index?: number;
    // Purchase fields
    price: number | null;
    currency: string;
    hasWatchAccess: boolean;
}
