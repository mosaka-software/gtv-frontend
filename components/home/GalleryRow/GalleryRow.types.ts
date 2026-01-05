export interface GalleryItem {
  id: string;
  title: string;
  thumbnailUri: string;
  price: number;
  percentChange: number;
}

export interface GalleryRowItemProps {
    item: GalleryItem;
    index: number;
    onWatchPress?: (item: GalleryItem) => void;
}

export interface GalleryRowProps {
  title: string;
  items: GalleryItem[];
  onItemWatchPress?: (item: GalleryItem) => void;
}