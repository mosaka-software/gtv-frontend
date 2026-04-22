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

export const videoService = {
    createVideoUpload: async (title: string): Promise<TusUploadCredentials> => {
        return apiClient.postWithParams<TusUploadCredentials>(
            '/videos/create-upload',
            { title }
        );
    },

    getVideoStatus: async (episodeId: number): Promise<VideoStatusResponse> => {
        return apiClient.get<VideoStatusResponse>(`/videos/status/${episodeId}`);
    },
};
