import { apiClient } from '../config';

// Response from /videos/create-upload
export interface TusUploadCredentials {
    videoId: string;
    libraryId: string;
    signature: string;
    expirationTime: string;
}

export const videoService = {
    /**
     * Create a Bunny video and get TUS upload credentials
     * @param title - Video title (auto-generated timestamp)
     */
    createVideoUpload: async (title: string): Promise<TusUploadCredentials> => {
        return apiClient.postWithParams<TusUploadCredentials>(
            '/videos/create-upload',
            { title }
        );
    },
};
