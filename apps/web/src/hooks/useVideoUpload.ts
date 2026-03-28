'use client';

import { useState, useCallback, useRef } from 'react';
import * as tus from 'tus-js-client';
import { videoService } from '@guillotine/shared';
import type { TusUploadCredentials } from '@guillotine/shared';

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';

export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface UploadState {
    status: UploadStatus;
    progress: number;
    uploadId: string | null;
}

const INITIAL_STATE: UploadState = {
    status: 'idle',
    progress: 0,
    uploadId: null,
};

export function useVideoUpload() {
    const [uploadState, setUploadState] = useState<UploadState>(INITIAL_STATE);
    const uploadRef = useRef<tus.Upload | null>(null);

    const uploadWithTus = useCallback(
        (file: File, credentials: TusUploadCredentials): Promise<void> => {
            return new Promise((resolve, reject) => {
                const upload = new tus.Upload(file, {
                    endpoint: BUNNY_TUS_ENDPOINT,
                    retryDelays: [0, 3000, 5000, 10000, 20000],
                    headers: {
                        AuthorizationSignature: credentials.signature,
                        AuthorizationExpire: credentials.expirationTime,
                        VideoId: credentials.videoId,
                        LibraryId: credentials.libraryId,
                    },
                    metadata: {
                        filetype: file.type || 'video/mp4',
                        title: `video-${Date.now()}`,
                    },
                    onProgress: (bytesUploaded, bytesTotal) => {
                        const progress = bytesUploaded / bytesTotal;
                        setUploadState((prev) => ({ ...prev, progress }));
                    },
                    onSuccess: () => resolve(),
                    onError: (error) => reject(error),
                });

                uploadRef.current = upload;
                upload.start();
            });
        },
        [],
    );

    const startUpload = useCallback(
        async (file: File) => {
            setUploadState({ status: 'uploading', progress: 0, uploadId: null });

            try {
                const title = `video-${Date.now()}`;
                const credentials = await videoService.createVideoUpload(title);

                setUploadState((prev) => ({
                    ...prev,
                    uploadId: credentials.videoId,
                }));

                await uploadWithTus(file, credentials);

                setUploadState((prev) => ({
                    ...prev,
                    status: 'success',
                    progress: 1,
                }));
            } catch (error) {
                console.error('Upload failed:', error);
                setUploadState((prev) => ({ ...prev, status: 'error' }));
            }
        },
        [uploadWithTus],
    );

    const resetUpload = useCallback(() => {
        if (uploadRef.current) {
            uploadRef.current.abort();
            uploadRef.current = null;
        }
        setUploadState(INITIAL_STATE);
    }, []);

    return { uploadState, startUpload, resetUpload };
}
