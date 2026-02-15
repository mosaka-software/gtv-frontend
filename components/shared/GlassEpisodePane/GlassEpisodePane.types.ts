export interface GlassEpisodePaneProps {
    id: number;
    title: string;
    description: string;
    episodeNumber: number;
    onPress?: (id: number) => void;
    released: boolean;
    releaseKwargs?: string;
    isFeatured?: boolean;
    isCentered?: boolean;
    index?: number;
}
