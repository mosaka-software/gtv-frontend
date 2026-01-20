import { apiClient } from '../config';

export interface CreateUploadUrlPayload {
    file_name: string;
    file_size: number;
    mime_type: string;
}

export interface UploadUrlResponse {
    upload_url: string;
    video_id: string;
    expires_at: string;
}

// Flag to use mock (set to false when backend is ready)
const USE_MOCK = true;

export const videoService = {
    createUploadUrl: async (
        payload: CreateUploadUrlPayload
    ): Promise<UploadUrlResponse> => {
        if (USE_MOCK) {
            // Simulate API delay
            await new Promise((resolve) => setTimeout(resolve, 500));

            return {
                upload_url:
                    'https://mock-bunny-upload.test/upload?token=mock123',
                video_id: `video-${Date.now()}`,
                expires_at: new Date(Date.now() + 3600000).toISOString(),
            };
        }

        return apiClient.post<UploadUrlResponse>('/video/upload-url', payload);
    },
};
