import type { ReleaseType } from '@/services/episode/episode.service';

export interface SeriesDropdownOption {
    label: string;
    value: string;
}

export interface UploadEpisodeData {
    title: string;
    description: string;
    selectedSeriesId?: string;
    releaseType: ReleaseType;
    scheduledReleaseDate: Date | null;
    price: string;
}

export interface UploadEpisodeProps {
    isPilot: boolean;
    data: UploadEpisodeData;
    onDataChange: (data: Partial<UploadEpisodeData>) => void;
    onUploadVideo: () => void;
    onUploadThumbnail: () => void;
    selectedVideoName?: string | null;
}
