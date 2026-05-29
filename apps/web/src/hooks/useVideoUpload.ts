'use client';

import { useState, useCallback, useRef } from 'react';
import * as tus from 'tus-js-client';
import { videoService, analyticsService } from '@guillotine/shared';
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

/**
 * Whether an error from tus-js-client looks like Bunny rejecting our
 * presigned credentials. Bunny signed URLs expire ~24h after issue, but a
 * slow upload on a weak connection can stretch past that. The fix is to
 * fetch fresh credentials and resume the same upload from its byte offset.
 */
function isAuthExpiryError(error: Error | tus.DetailedError): boolean {
    const detailed = error as Partial<tus.DetailedError>;
    const status = detailed.originalResponse?.getStatus?.();
    if (status === 401 || status === 403) return true;
    const message = (error.message || '').toLowerCase();
    return (
        message.includes('signature') ||
        message.includes('expired') ||
        message.includes('unauthorized') ||
        message.includes('forbidden')
    );
}

export function useVideoUpload() {
    const [uploadState, setUploadState] = useState<UploadState>(INITIAL_STATE);
    const uploadRef = useRef<tus.Upload | null>(null);

    const uploadWithTus = useCallback(
        (file: File, initialCredentials: TusUploadCredentials, title: string): Promise<void> => {
            // One refresh attempt per credential failure. Without a cap a
            // genuinely broken auth setup would loop forever.
            let credentials = initialCredentials;
            let refreshAttempted = false;
            let resumeUrl: string | null = null;

            const buildUpload = (resolve: () => void, reject: (err: unknown) => void) => {
                const options: tus.UploadOptions = {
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
                        title,
                    },
                    onProgress: (bytesUploaded, bytesTotal) => {
                        const progress = bytesUploaded / bytesTotal;
                        setUploadState((prev) => ({ ...prev, progress }));
                    },
                    onSuccess: () => resolve(),
                    onError: async (error) => {
                        if (refreshAttempted || !isAuthExpiryError(error)) {
                            reject(error);
                            return;
                        }
                        refreshAttempted = true;
                        try {
                            console.log(
                                'TUS auth error — refreshing Bunny credentials and resuming',
                            );
                            // Re-sign the SAME bunny video. Bunny signatures are
                            // scoped to a specific video_id, so we can't just patch
                            // a new signature onto the old id.
                            credentials = await videoService.refreshVideoCredentials(
                                credentials.videoId,
                            );
                            resumeUrl = uploadRef.current?.url ?? null;
                            buildUpload(resolve, reject);
                        } catch (refreshErr) {
                            reject(refreshErr);
                        }
                    },
                };
                if (resumeUrl) {
                    options.uploadUrl = resumeUrl;
                }
                const upload = new tus.Upload(file, options);
                uploadRef.current = upload;
                upload.start();
            };

            return new Promise((resolve, reject) => {
                buildUpload(resolve, reject);
            });
        },
        [],
    );

    const startUpload = useCallback(
        async (file: File, episodeTitle?: string) => {
            setUploadState({ status: 'uploading', progress: 0, uploadId: null });
            // Funnel top — fire BEFORE any network call so a network failure
            // still produces an upload-attempt event.
            analyticsService.track('episode_upload_started', {
                file_size: file.size,
                file_type: file.type,
            });
            const startedAt = Date.now();

            try {
                // Use the user-facing episode title so the Bunny library is
                // browsable. Fall back to a timestamp if not provided yet.
                const title = episodeTitle?.trim() || `video-${Date.now()}`;
                const credentials = await videoService.createVideoUpload(title);

                setUploadState((prev) => ({
                    ...prev,
                    uploadId: credentials.videoId,
                }));

                await uploadWithTus(file, credentials, title);

                setUploadState((prev) => ({
                    ...prev,
                    status: 'success',
                    progress: 1,
                }));
                analyticsService.track('episode_upload_succeeded', {
                    bunny_id: credentials.videoId,
                    file_size: file.size,
                    duration_ms: Date.now() - startedAt,
                });
            } catch (error) {
                console.error('Upload failed:', error);
                const message = error instanceof Error ? error.message : String(error);
                analyticsService.trackError('episode_upload_failed', message, {
                    endpoint: 'tus/createVideoUpload',
                    stack: error instanceof Error ? error.stack : undefined,
                });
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
