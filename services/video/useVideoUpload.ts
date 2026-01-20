import { useState, useCallback } from 'react';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { videoService } from './video.service';
import {
    INITIAL_UPLOAD_STATE,
    type UploadFileState,
} from '@/screens/CreateEpisodeScreen/CreateEpisodeScreen.types';

export const useVideoUpload = () => {
    const [uploadState, setUploadState] =
        useState<UploadFileState>(INITIAL_UPLOAD_STATE);

    const uploadToBunny = useCallback(
        async (uploadUrl: string, file: DocumentPickerAsset) => {
            // If using mock URL, simulate upload instead of actual PUT
            if (uploadUrl.includes('mock-bunny-upload')) {
                // Simulate upload progress
                for (let i = 0; i <= 10; i++) {
                    await new Promise((resolve) => setTimeout(resolve, 200));
                    setUploadState((prev) => ({ ...prev, progress: i / 10 }));
                }
                return;
            }

            // Real upload
            const fileResp = await fetch(file.uri);
            const blob = await fileResp.blob();

            await fetch(uploadUrl, {
                method: 'PUT',
                headers: { 'Content-Type': file.mimeType ?? 'video/mp4' },
                body: blob,
            });
        },
        []
    );

    const startUpload = useCallback(
        async (file: DocumentPickerAsset) => {
            setUploadState((prev) => ({
                ...prev,
                status: 'uploading',
                needsUpload: false,
                progress: 0,
            }));

            try {
                // Step 1: Get signed upload URL from backend
                const { upload_url, video_id } =
                    await videoService.createUploadUrl({
                        file_name: file.name ?? 'video.mp4',
                        file_size: file.size ?? 0,
                        mime_type: file.mimeType ?? 'video/mp4',
                    });

                // Step 2: Upload file to Bunny.net (or mock)
                await uploadToBunny(upload_url, file);

                // Step 3: Mark success
                setUploadState((prev) => ({
                    ...prev,
                    status: 'success',
                    uploadId: video_id,
                    progress: 1,
                }));
            } catch (error) {
                console.error('Upload failed:', error);
                setUploadState((prev) => ({
                    ...prev,
                    status: 'error',
                }));
            }
        },
        [uploadToBunny]
    );

    const resetUpload = useCallback(() => {
        setUploadState(INITIAL_UPLOAD_STATE);
    }, []);

    return {
        uploadState,
        setUploadState,
        startUpload,
        resetUpload,
    };
};
