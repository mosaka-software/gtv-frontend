import { apiClient } from '../config';

export interface TusUploadCredentials {
    videoId: string;
    libraryId: string;
    signature: string;
    expirationTime: string;
}

export const videoService = {
    createVideoUpload: async (title: string): Promise<TusUploadCredentials> => {
        return apiClient.postWithParams<TusUploadCredentials>(
            '/videos/create-upload',
            { title }
        );
    },
};
