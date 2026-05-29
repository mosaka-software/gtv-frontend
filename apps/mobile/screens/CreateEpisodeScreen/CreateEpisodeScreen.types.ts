import type { DocumentPickerAsset } from 'expo-document-picker';
import type { ReleaseType } from '@/services/episode/episode.service';

export enum EpisodeStep {
    UPLOAD = 1,
    REVIEW = 2,
}

export interface EpisodeFormData {
    selectedSeriesId: string;
    title: string;
    description: string;
    videoUri: string | null;
    thumbnailUri: string | null;
    releaseType: ReleaseType;
    scheduledReleaseDate: Date | null;
    isPaidContent: boolean;
    price: string;
    fundraisingGoal: string;
    isHidden: boolean;
    season: string;
}

export interface UploadFileState {
    file: DocumentPickerAsset | null;
    uploadId: string | null;
    /**
     * `processing` means TUS finished sending bytes but Bunny is still encoding.
     * The episode can still be published from this state — viewers' players will
     * also poll status — but the creator UI should not promise the video is
     * playable yet.
     */
    status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
    progress: number;
    needsUpload: boolean;
}

export const INITIAL_UPLOAD_STATE: UploadFileState = {
    file: null,
    uploadId: null,
    status: 'idle',
    progress: 0,
    needsUpload: false,
};
