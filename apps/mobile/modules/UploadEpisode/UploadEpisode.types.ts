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
    isPaidContent: boolean;
    price: string;
    fundraisingGoal: string;
    isHidden: boolean;
    season: string;
}

export interface UploadEpisodeProps {
    isPilot: boolean;
    data: UploadEpisodeData;
    onDataChange: (data: Partial<UploadEpisodeData>) => void;
    onTogglePaidContent: () => void;
    onUploadVideo: () => void;
    onUploadThumbnail: () => void;
    selectedVideoName?: string | null;
    isPaidContentDisabled?: boolean;
    paidContentDisabledHint?: string;
    onPaidContentDisabledHintPress?: () => void;
    seasonOptions: SeriesDropdownOption[];
    onAddSeason: (seasonName: string) => Promise<void>;
}
