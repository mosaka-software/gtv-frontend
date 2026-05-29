import { apiClient } from '../config';

export interface TusUploadCredentials {
    videoId: string;
    libraryId: string;
    signature: string;
    expirationTime: string;
}

export type VideoProcessingStatus = 'processing' | 'ready' | 'failed';

export interface VideoStatusResponse {
    episode_id: number;
    status: VideoProcessingStatus;
}

export interface VideoStatusByBunnyIdResponse {
    bunny_id: string;
    status: VideoProcessingStatus;
}

export const videoService = {
    createVideoUpload: async (title: string): Promise<TusUploadCredentials> => {
        return apiClient.postWithParams<TusUploadCredentials>(
            '/videos/create-upload',
            { title }
        );
    },

    /**
     * Re-sign TUS headers for an existing bunny_id (no new video is created
     * on Bunny). Use this when a long upload outlasts the original signature's
     * TTL — the client can then resume the same TUS upload with fresh auth.
     */
    refreshVideoCredentials: async (
        bunnyId: string
    ): Promise<TusUploadCredentials> => {
        return apiClient.post<TusUploadCredentials>(
            `/videos/refresh-credentials/${bunnyId}`,
            undefined
        );
    },

    getVideoStatus: async (episodeId: number): Promise<VideoStatusResponse> => {
        return apiClient.get<VideoStatusResponse>(`/videos/status/${episodeId}`);
    },

    /** Poll processing status from the bunny_id (no episode required). */
    getVideoStatusByBunnyId: async (
        bunnyId: string
    ): Promise<VideoStatusByBunnyIdResponse> => {
        return apiClient.get<VideoStatusByBunnyIdResponse>(
            `/videos/status/by-bunny-id/${bunnyId}`
        );
    },
};
