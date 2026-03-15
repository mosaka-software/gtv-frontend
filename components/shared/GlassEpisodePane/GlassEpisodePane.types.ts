export interface GlassEpisodePaneProps {
    id: number;
    title: string;
    description: string;
    episodeNumber: number;
    onPress?: (id: number) => void;
    onBuyPress?: () => void;
    released: boolean;
    releaseType: string;
    releaseKwargs?: string;
    price: number | null;
    currency: string;
    hasWatchAccess: boolean;
    isFeatured?: boolean;
    isCentered?: boolean;
    index?: number;
    hidden?: boolean;
    fundraiseProgress?: number;
    fundraiseAmount?: number;
}
