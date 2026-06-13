import { apiClient } from '../config';

// Response from /videos/create-upload
export interface TusUploadCredentials {
    videoId: string;
    libraryId: string;
    signature: string;
    expirationTime: string;
}

export type VideoProcessingStatus = 'processing' | 'ready' | 'failed';

export interface VideoStatusByBunnyIdResponse {
    bunny_id: string;
    status: VideoProcessingStatus;
}

export const videoService = {
    /**
     * Create a Bunny video and get TUS upload credentials
     * @param title - Video title sent to Bunny + used as TUS metadata
     */
    createVideoUpload: async (title: string): Promise<TusUploadCredentials> => {
        return apiClient.postWithParams<TusUploadCredentials>(
            '/videos/create-upload',
            { title }
        );
    },

    /**
     * Re-sign TUS headers for an existing bunny_id (no new video is created
     * on Bunny). Use this when a long upload outlasts the original signature's
     * TTL — the client resumes the same TUS upload with fresh auth.
     */
    refreshVideoCredentials: async (
        bunnyId: string
    ): Promise<TusUploadCredentials> => {
        return apiClient.post<TusUploadCredentials>(
            `/videos/refresh-credentials/${bunnyId}`,
            undefined
        );
    },

    /**
     * Poll Bunny processing status by bunny_id (no episode required).
     * Used during the mobile upload flow to wait for encoding to finish before
     * we tell the creator the video is ready.
     */
    getVideoStatusByBunnyId: async (
        bunnyId: string
    ): Promise<VideoStatusByBunnyIdResponse> => {
        return apiClient.get<VideoStatusByBunnyIdResponse>(
            `/videos/status/by-bunny-id/${bunnyId}`
        );
    },
};
