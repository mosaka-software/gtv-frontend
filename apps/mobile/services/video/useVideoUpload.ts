import { useState, useCallback, useRef, useEffect } from 'react';
import * as tus from 'tus-js-client';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { videoService, type TusUploadCredentials } from './video.service';
import {
    INITIAL_UPLOAD_STATE,
    type UploadFileState,
} from '@/screens/CreateEpisodeScreen/CreateEpisodeScreen.types';

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';
// How often to poll Bunny status while encoding. Bunny finishes in seconds for
// small clips and several minutes for full-length episodes — 10s is a fine
// middle ground that doesn't hammer the API.
const STATUS_POLL_INTERVAL_MS = 10_000;

export const useVideoUpload = () => {
    const [uploadState, setUploadState] =
        useState<UploadFileState>(INITIAL_UPLOAD_STATE);
    const uploadRef = useRef<tus.Upload | null>(null);
    const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Poll Bunny processing status while the video is encoding. Transitions
    // the UI from `processing` to either `success` or `error` once Bunny is
    // done. This is what stops the creator from seeing a misleading "success"
    // before the video can actually play.
    useEffect(() => {
        if (uploadState.status !== 'processing' || !uploadState.uploadId) {
            return;
        }
        const bunnyId = uploadState.uploadId;
        let cancelled = false;

        const poll = async () => {
            try {
                const result = await videoService.getVideoStatusByBunnyId(bunnyId);
                if (cancelled) return;
                if (result.status === 'ready') {
                    setUploadState((prev) => ({
                        ...prev,
                        status: 'success',
                        progress: 1,
                    }));
                    return;
                }
                if (result.status === 'failed') {
                    setUploadState((prev) => ({ ...prev, status: 'error' }));
                    return;
                }
            } catch (err) {
                // Transient errors (e.g. backend hiccup) shouldn't tank the
                // upload — keep polling. A persistent failure will surface as
                // a 'failed' status from the backend eventually.
                console.warn('Video status poll failed:', err);
            }
            if (!cancelled) {
                pollTimerRef.current = setTimeout(poll, STATUS_POLL_INTERVAL_MS);
            }
        };

        poll();

        return () => {
            cancelled = true;
            if (pollTimerRef.current) {
                clearTimeout(pollTimerRef.current);
                pollTimerRef.current = null;
            }
        };
    }, [uploadState.status, uploadState.uploadId]);

    /**
     * Whether an error from tus-js-client looks like Bunny rejecting our
     * presigned credentials. Bunny signed URLs expire ~24h after issue, but
     * a slow upload on a weak connection can stretch past that. The fix is
     * to fetch fresh credentials and resume the same upload from its byte
     * offset (tus-js-client supports this when we pass `uploadUrl`).
     */
    const isAuthExpiryError = (error: Error | tus.DetailedError): boolean => {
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
    };

    const uploadWithTus = useCallback(
        (
            blob: Blob,
            initialCredentials: TusUploadCredentials,
            file: DocumentPickerAsset,
            title: string
        ): Promise<void> => {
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
                        filetype: file.mimeType || 'video/mp4',
                        title,
                    },
                    onProgress: (bytesUploaded, bytesTotal) => {
                        const progress = bytesUploaded / bytesTotal;
                        setUploadState((prev) => ({ ...prev, progress }));
                    },
                    onSuccess: () => {
                        resolve();
                    },
                    onError: async (error) => {
                        if (refreshAttempted || !isAuthExpiryError(error)) {
                            reject(error);
                            return;
                        }
                        refreshAttempted = true;
                        try {
                            console.log(
                                'TUS auth error — refreshing Bunny credentials and resuming'
                            );
                            // Re-sign the SAME bunny video. Bunny signatures
                            // are scoped to a specific video_id (sha256 of
                            // library_id + api_key + expires + video_id), so we
                            // can't just patch a new signature onto the old id.
                            credentials = await videoService.refreshVideoCredentials(
                                credentials.videoId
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
                const upload = new tus.Upload(blob, options);
                uploadRef.current = upload;
                upload.start();
            };

            return new Promise((resolve, reject) => {
                buildUpload(resolve, reject);
            });
        },
        []
    );

    const startUpload = useCallback(
        async (file: DocumentPickerAsset, episodeTitle?: string) => {
            setUploadState((prev) => ({
                ...prev,
                status: 'uploading',
                needsUpload: false,
                progress: 0,
            }));

            try {
                // Use the user-facing episode title for the Bunny library entry
                // so the Bunny dashboard is browsable. Fall back to a timestamp
                // only when the form hasn't been filled in yet.
                const title =
                    episodeTitle?.trim() || `video-${Date.now()}`;
                console.log('=== CREATING VIDEO UPLOAD ===');
                console.log('Title:', title);
                const credentials = await videoService.createVideoUpload(title);
                console.log('Credentials received:', credentials);

                // Store videoId immediately so publish can proceed in parallel
                setUploadState((prev) => ({
                    ...prev,
                    uploadId: credentials.videoId,
                }));

                const fileResp = await fetch(file.uri);
                const blob = await fileResp.blob();

                console.log('=== STARTING TUS UPLOAD ===');
                console.log('Endpoint:', BUNNY_TUS_ENDPOINT);
                await uploadWithTus(blob, credentials, file, title);

                // TUS upload bytes are done, but Bunny still needs to encode.
                // Move to 'processing'; the effect above polls Bunny and
                // transitions to 'success' once encoding completes.
                console.log('=== TUS UPLOAD COMPLETE — WAITING FOR BUNNY ENCODE ===');
                console.log('Video ID:', credentials.videoId);
                setUploadState((prev) => ({
                    ...prev,
                    status: 'processing',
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
