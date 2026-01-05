export interface EpisodeTileProps {
    id: number;
    title: string;
    description: string;
    onPress?: (id: number) => void;
}
