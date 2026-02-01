import { useState, useCallback, useRef } from 'react';
import * as tus from 'tus-js-client';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { videoService, type TusUploadCredentials } from './video.service';
import {
    INITIAL_UPLOAD_STATE,
    type UploadFileState,
} from '@/screens/CreateEpisodeScreen/CreateEpisodeScreen.types';

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';

export const useVideoUpload = () => {
    const [uploadState, setUploadState] =
        useState<UploadFileState>(INITIAL_UPLOAD_STATE);
    const uploadRef = useRef<tus.Upload | null>(null);

    const uploadWithTus = useCallback(
        (
            blob: Blob,
            credentials: TusUploadCredentials,
            file: DocumentPickerAsset
        ): Promise<void> => {
            return new Promise((resolve, reject) => {
                const upload = new tus.Upload(blob, {
                    endpoint: BUNNY_TUS_ENDPOINT,
                    retryDelays: [0, 3000, 5000, 10000, 20000],
                    headers: {
                        AuthorizationSignature: credentials.signature,
                        AuthorizationExpire: credentials.expirationTime,
                        VideoId: credentials.videoId,
                        LibraryId: credentials.libraryId,
                    },
                    metadata: {
                        filetype: file.mimeType || 'video/mp4',
                        title: `video-${Date.now()}`,
                    },
                    onProgress: (bytesUploaded, bytesTotal) => {
                        const progress = bytesUploaded / bytesTotal;
                        setUploadState((prev) => ({ ...prev, progress }));
                    },
                    onSuccess: () => {
                        resolve();
                    },
                    onError: (error) => {
                        reject(error);
                    },
                });

                uploadRef.current = upload;
                upload.start();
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
                // Step 1: Get TUS credentials from backend
                const title = `video-${Date.now()}`;
                console.log('=== CREATING VIDEO UPLOAD ===');
                console.log('Title:', title);
                const credentials = await videoService.createVideoUpload(title);
                console.log('Credentials received:', credentials);

                // Step 2: Store videoId immediately so publish can proceed while upload continues
                setUploadState((prev) => ({
                    ...prev,
                    uploadId: credentials.videoId,
                }));

                // Step 3: Convert file to blob for TUS
                const fileResp = await fetch(file.uri);
                const blob = await fileResp.blob();

                // Step 4: Upload using TUS protocol
                console.log('=== STARTING TUS UPLOAD ===');
                console.log('Endpoint:', BUNNY_TUS_ENDPOINT);
                await uploadWithTus(blob, credentials, file);

                // Step 5: Mark success
                console.log('=== UPLOAD SUCCESS ===');
                console.log('Video ID:', credentials.videoId);
                setUploadState((prev) => ({
                    ...prev,
                    status: 'success',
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
        [uploadWithTus]
    );

    const resetUpload = useCallback(() => {
        if (uploadRef.current) {
            uploadRef.current.abort();
            uploadRef.current = null;
        }
        setUploadState(INITIAL_UPLOAD_STATE);
    }, []);

    return {
        uploadState,
        setUploadState,
        startUpload,
        resetUpload,
    };
};
