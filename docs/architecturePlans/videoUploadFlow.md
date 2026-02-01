# Architecture Plan: Video Upload Flow for CreateEpisode

## Overview

A seamless, low-friction video upload system for the CreateEpisode flow that begins uploading in the background when users navigate to the Review step. Users can publish their episode without waiting for the upload to complete, ensuring a confident and frustration-free experience.

## Design Philosophy

The upload experience should feel **magical and seamless**:
- Upload starts automatically in the background (no explicit "Upload" button after file selection)
- Users are never blocked from publishing due to upload progress
- Clear, calm status messaging that instills confidence
- State management prevents unnecessary re-uploads when navigating between steps

---

## User Flow

```
Step 1: Upload Episode
    ↓
User taps "Upload Video" MediaUpload box
    ↓
Expo Document Picker opens → User selects video file
    ↓
File stored in UploadFileState (needsUpload: true, status: "idle")
    ↓
User taps "Continue"
    ↓
Step 2: Review & Publish
    ↓
useEffect detects needsUpload: true → Background upload begins automatically
    ↓
Upload Status Messages:
  - "uploading" → "Your video is uploading in the background..."
  - "success"   → "Video uploaded successfully ✓"
  - "error"     → "Upload failed" (handled in fast-follow)
    ↓
User taps "Publish" (enabled as long as file exists)
    ↓
Metadata saved → User navigated back → Notification sent when video ready
```

---

## State Management

### UploadFileState Interface

```typescript
// In CreateEpisodeScreen.types.ts
export interface UploadFileState {
    file: DocumentPickerAsset | null;  // The selected file from Expo Document Picker
    uploadId: string | null;           // Backend upload reference (video ID)
    status: 'idle' | 'uploading' | 'success' | 'error';
    progress: number;                  // 0 to 1
    needsUpload: boolean;              // Did the file change since last upload?
}

export const INITIAL_UPLOAD_STATE: UploadFileState = {
    file: null,
    uploadId: null,
    status: 'idle',
    progress: 0,
    needsUpload: false,
};
```

### State Transitions

| Action | State Change |
|--------|--------------|
| User selects file | `{ file, needsUpload: true, status: 'idle', progress: 0 }` |
| Navigate to Review (needsUpload: true) | `{ status: 'uploading', needsUpload: false }` |
| Upload progress update | `{ progress: 0.X }` |
| Upload completes | `{ status: 'success', uploadId: '...' }` |
| Upload fails | `{ status: 'error' }` |
| User selects different file | `{ file: newFile, needsUpload: true, status: 'idle', progress: 0 }` |

---

## Visual Layout

### Review Step - Upload Status Display

```
┌─────────────────────────────────────────┐
│  Review & Publish                       │
│  Review your episode before publishing  │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────────────────────────────┐│
│  │  SERIES                      [Edit] ││
│  ├─────────────────────────────────────┤│
│  │  My Amazing Series                  ││
│  └─────────────────────────────────────┘│
│                                         │
│  ┌─────────────────────────────────────┐│
│  │  EPISODE DETAILS             [Edit] ││
│  ├─────────────────────────────────────┤│
│  │  Title                              ││
│  │  Episode 5: The Return              ││
│  │                                     ││
│  │  Description                        ││
│  │  In this episode, our heroes...     ││
│  │                                     ││
│  │  Video                              ││
│  │  ⏳ Uploading in background...      ││  ← Dynamic status
│  │     Continue to publish - we'll     ││
│  │     notify you when ready           ││
│  │                                     ││
│  │  Thumbnail                          ││
│  │  ✓ Uploaded                         ││
│  └─────────────────────────────────────┘│
│                                         │
│     ┌────────┐    ┌──────────────┐      │
│     │  Back  │    │   Publish    │      │  ← Always enabled if file exists
│     └────────┘    └──────────────┘      │
└─────────────────────────────────────────┘
```

### Upload Status Messages

| Status | Display |
|--------|---------|
| `idle` (no file) | `✗ Not uploaded` |
| `idle` (file selected) | `📎 Video selected - will upload on review` |
| `uploading` | `⏳ Uploading in background... Continue to publish - we'll notify you when ready` |
| `success` | `✓ Video uploaded successfully` |
| `error` | `⚠️ Upload failed - tap to retry` (fast-follow) |

---

## Architecture

### New Files to Create

```
hooks/
└── useVideoUpload.ts                    # Upload orchestration hook

services/
└── video/
    ├── index.ts
    ├── video.service.ts                 # Video API service
    └── video.service.mock.ts            # Mock implementation
```

### Files to Modify

```
screens/CreateEpisodeScreen/
├── CreateEpisodeScreen.tsx              # Add file picker handler
├── CreateEpisodeScreen.types.ts         # Add UploadFileState interface
├── useCreateEpisodeScreen.ts            # Add upload state & logic
└── components/
    └── EpisodeReviewStep.tsx            # Add upload status display

modules/UploadEpisode/
└── UploadEpisode.tsx                    # Show selected file state in MediaUpload
```

---

## Implementation Details

### 1. File Picker Integration (handleUploadVideo)

```typescript
// In CreateEpisodeScreen.tsx
import * as DocumentPicker from 'expo-document-picker';

const handleUploadVideo = async () => {
    const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const file = result.assets[0];
    setUploadState({
        file,
        uploadId: null,
        needsUpload: true,
        status: 'idle',
        progress: 0,
    });

    // Also update episodeData for form state
    updateEpisodeData({ videoUri: file.uri });
};
```

### 2. useVideoUpload Hook

```typescript
// hooks/useVideoUpload.ts
import { useState, useCallback } from 'react';
import { videoService } from '@/services';
import type { UploadFileState } from '@/screens/CreateEpisodeScreen/CreateEpisodeScreen.types';

export const useVideoUpload = () => {
    const [uploadState, setUploadState] = useState<UploadFileState>(INITIAL_UPLOAD_STATE);

    const startUpload = useCallback(async (file: DocumentPickerAsset) => {
        setUploadState(prev => ({
            ...prev,
            status: 'uploading',
            needsUpload: false,
            progress: 0,
        }));

        try {
            // Step 1: Get signed upload URL from backend
            const { upload_url, video_id } = await videoService.createUploadUrl({
                file_name: file.name,
                file_size: file.size ?? 0,
                mime_type: file.mimeType ?? 'video/mp4',
            });

            // Step 2: Upload file to Bunny.net
            const fileResp = await fetch(file.uri);
            const blob = await fileResp.blob();

            await fetch(upload_url, {
                method: 'PUT',
                headers: {
                    'Content-Type': file.mimeType ?? 'video/mp4',
                },
                body: blob,
            });

            // Step 3: Mark success
            setUploadState(prev => ({
                ...prev,
                status: 'success',
                uploadId: video_id,
                progress: 1,
            }));
        } catch (error) {
            console.error('Upload failed:', error);
            setUploadState(prev => ({
                ...prev,
                status: 'error',
            }));
        }
    }, []);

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
```

### 3. Background Upload Trigger (Review Step)

```typescript
// In useCreateEpisodeScreen.ts
const { uploadState, setUploadState, startUpload } = useVideoUpload();

// Trigger upload when entering Review step with a file that needs upload
useEffect(() => {
    if (currentStep === EpisodeStep.REVIEW && uploadState.needsUpload && uploadState.file) {
        startUpload(uploadState.file);
    }
}, [currentStep, uploadState.needsUpload, uploadState.file, startUpload]);
```

### 4. Video Service (with Mock)

```typescript
// services/video/video.service.ts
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
    createUploadUrl: async (payload: CreateUploadUrlPayload): Promise<UploadUrlResponse> => {
        if (USE_MOCK) {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500));

            return {
                upload_url: 'https://mock-bunny-upload.test/upload?token=mock123',
                video_id: `video-${Date.now()}`,
                expires_at: new Date(Date.now() + 3600000).toISOString(),
            };
        }

        return apiClient.post<UploadUrlResponse>('/video/upload-url', payload);
    },
};
```

### 5. Mock Upload to Bunny (for testing)

Since we're mocking, we also need to handle the actual PUT to the mock URL:

```typescript
// In useVideoUpload.ts - modify the upload logic
const uploadToBunny = async (uploadUrl: string, file: DocumentPickerAsset) => {
    // If using mock URL, simulate upload instead of actual PUT
    if (uploadUrl.includes('mock-bunny-upload')) {
        // Simulate upload progress
        for (let i = 0; i <= 10; i++) {
            await new Promise(resolve => setTimeout(resolve, 200));
            setUploadState(prev => ({ ...prev, progress: i / 10 }));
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
};
```

---

## Publish Behavior

### Non-Blocking Publish

The Publish button should be **enabled** as long as:
- `uploadState.file` exists (user has selected a video)
- Required metadata is filled (title, description, series)

The user can publish regardless of `uploadState.status`:
- If status is `uploading` → Episode metadata is saved, upload continues in background
- If status is `success` → Episode metadata is saved, video already uploaded
- If status is `error` → (Fast-follow: prompt user or allow retry)

### onPublish Handler (No Changes Needed)

The current `onPublish` handler in `useCreateEpisodeScreen.ts:38-60` already handles metadata saving correctly. The video upload is decoupled and handled separately from metadata publishing.

---

## Video-Episode Association (Backend Responsibility)

The frontend **does not** pass the video_id in the publish payload. Instead, the backend handles the video-episode association through one of these mechanisms:

### Option 1: Polling-Based Association
- Backend periodically polls Bunny.net for completed uploads
- When upload completes, backend matches video to episode using metadata from the upload session (e.g., user ID, timestamp, filename)
- Episode record is updated with video_url once processing is complete

### Option 2: Webhook-Based Association
- Bunny.net sends a webhook to backend when video processing completes
- Webhook payload includes video_id and any metadata passed during upload session creation
- Backend updates the episode record with the video_url

### Frontend Contract
- Frontend calls `videoService.createUploadUrl()` which internally associates the upload session with the current user/context
- Frontend uploads directly to the signed Bunny URL
- Frontend does NOT need to explicitly link video to episode
- Backend handles all association logic server-side

This architecture keeps the publish flow simple and non-blocking - the user publishes metadata immediately while video processing happens asynchronously.

---

## Dependencies

| Package | Purpose | Install Command |
|---------|---------|-----------------|
| expo-document-picker | Native file picker | `npx expo install expo-document-picker` |

> Note: expo-document-picker should already work with your Expo setup. Run `npx expo install` to ensure proper version.

---

## Implementation Order

| Step | Task | File(s) |
|------|------|---------|
| 1 | Add UploadFileState interface and initial state | `CreateEpisodeScreen.types.ts` |
| 2 | Create video service with mock | `services/video/video.service.ts`, `services/video/index.ts`, `services/index.ts` |
| 3 | Create useVideoUpload hook | `hooks/useVideoUpload.ts` |
| 4 | Integrate file picker in handleUploadVideo | `CreateEpisodeScreen.tsx` |
| 5 | Add upload state to useCreateEpisodeScreen | `useCreateEpisodeScreen.ts` |
| 6 | Add background upload trigger on Review step | `useCreateEpisodeScreen.ts` |
| 7 | Update EpisodeReviewStep with upload status display | `EpisodeReviewStep.tsx`, `EpisodeReviewStep.types.ts` |
| 8 | Update UploadEpisode to show selected file state | `UploadEpisode.tsx` |

---

## Testing Checklist

- [ ] File picker opens when tapping "Upload Video"
- [ ] Selecting a file updates UploadFileState correctly
- [ ] Canceling file picker doesn't break state
- [ ] Navigating to Review step triggers upload when needsUpload is true
- [ ] Navigating back to Upload and returning to Review doesn't re-trigger upload (if file unchanged)
- [ ] Selecting a new file and returning to Review triggers new upload
- [ ] Upload status messages display correctly on Review step
- [ ] Publish button is enabled when file is selected (regardless of upload status)
- [ ] Publishing works while upload is in progress
- [ ] Mock upload simulates progress correctly

---

## Bunny TUS Integration (Production Implementation)

The production implementation uses Bunny's TUS (resumable upload) protocol instead of simple PUT uploads.

### Dependencies

```bash
npm install tus-js-client
```

### Backend Endpoint

```python
@app.post("/videos/create-upload")
def create_video_upload(title: str):
    """Create a Bunny video, save to DB, and return TUS upload credentials."""
    video = bunny.create_video(title)
    video_id = video["guid"]
    db.bunny_videos.create(guid=video_id, episode_id=None)
    headers = bunny.tus_presign_headers(video_id)
    return JSONResponse({
        "videoId": video_id,
        "libraryId": headers["LibraryId"],
        "signature": headers["AuthorizationSignature"],
        "expirationTime": headers["AuthorizationExpire"],
    })
```

### TUS Credentials Response

```typescript
interface TusUploadCredentials {
    videoId: string;       // Bunny video GUID
    libraryId: string;     // Bunny library ID
    signature: string;     // AuthorizationSignature header
    expirationTime: string; // AuthorizationExpire header
}
```

### Video Service (Production)

```typescript
// services/video/video.service.ts
import { apiClient } from '../config';

export interface TusUploadCredentials {
    videoId: string;
    libraryId: string;
    signature: string;
    expirationTime: string;
}

export const videoService = {
    /**
     * Create a Bunny video and get TUS upload credentials
     * @param title - Video title (auto-generated: video-{timestamp})
     */
    createVideoUpload: async (title: string): Promise<TusUploadCredentials> => {
        return apiClient.postWithParams<TusUploadCredentials>(
            '/videos/create-upload',
            { title }
        );
    },
};
```

### TUS Upload Implementation

```typescript
// services/video/useVideoUpload.ts
import * as tus from 'tus-js-client';
import { videoService, type TusUploadCredentials } from './video.service';

const BUNNY_TUS_ENDPOINT = 'https://video.bunnycdn.com/tusupload';

export const useVideoUpload = () => {
    const [uploadState, setUploadState] = useState<UploadFileState>(INITIAL_UPLOAD_STATE);

    const uploadWithTus = useCallback(
        async (
            file: DocumentPickerAsset,
            credentials: TusUploadCredentials,
        ) => {
            const fileResp = await fetch(file.uri);
            const blob = await fileResp.blob();

            return new Promise<void>((resolve, reject) => {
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
                        setUploadState(prev => ({ ...prev, progress }));
                    },
                    onSuccess: () => resolve(),
                    onError: (error) => reject(error),
                });

                // Check for previous uploads to resume
                upload.findPreviousUploads().then((previousUploads) => {
                    if (previousUploads.length) {
                        upload.resumeFromPreviousUpload(previousUploads[0]);
                    }
                    upload.start();
                });
            });
        },
        []
    );

    const startUpload = useCallback(
        async (file: DocumentPickerAsset) => {
            setUploadState(prev => ({
                ...prev,
                status: 'uploading',
                needsUpload: false,
                progress: 0,
            }));

            try {
                // Step 1: Get TUS credentials from backend
                const title = `video-${Date.now()}`;
                const credentials = await videoService.createVideoUpload(title);

                // Step 2: Upload using TUS protocol
                await uploadWithTus(file, credentials);

                // Step 3: Mark success with videoId
                setUploadState(prev => ({
                    ...prev,
                    status: 'success',
                    uploadId: credentials.videoId,
                    progress: 1,
                }));
            } catch (error) {
                console.error('Upload failed:', error);
                setUploadState(prev => ({
                    ...prev,
                    status: 'error',
                }));
            }
        },
        [uploadWithTus]
    );

    return { uploadState, setUploadState, startUpload };
};
```

### Episode Creation with Video GUID

When publishing, include the video GUID:

```typescript
// In useCreateEpisodeScreen.ts
onPublish: async () => {
    const payload = {
        series_id: Number(episodeData.selectedSeriesId),
        title: episodeData.title,
        description: episodeData.description,
        video_guid: uploadState.uploadId,  // Bunny video GUID
    };
    const episode = await episodeService.create(payload);
};
```

### TUS Upload Flow

```
User selects video file
         ↓
Navigate to Review step (triggers upload)
         ↓
Call POST /videos/create-upload?title=video-{timestamp}
         ↓
Receive: { videoId, libraryId, signature, expirationTime }
         ↓
Start TUS upload to https://video.bunnycdn.com/tusupload
  Headers: AuthorizationSignature, AuthorizationExpire, VideoId, LibraryId
         ↓
Track progress via onProgress callback
         ↓
On success: store videoId as uploadId
         ↓
On publish: include video_guid in episode creation
```

### TUS Benefits

| Feature | Benefit |
|---------|---------|
| Resumable uploads | Upload continues after network interruption |
| Chunked transfer | Handles large video files efficiently |
| Progress tracking | Real-time upload progress updates |
| Retry logic | Automatic retry with exponential backoff |

---

## Future Enhancements (Out of Scope)

- Error handling UI with retry capability
- Upload progress bar visualization
- Cancel upload functionality
- ~~Resume interrupted uploads~~ (Now supported via TUS)
- Backend webhook to associate uploaded video with episode
- Push notification when video processing is complete
- Thumbnail auto-generation from video

---

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Upload starts on Review step entry | Gives upload a "head start" while user reviews, reducing perceived wait time |
| `needsUpload` flag | Prevents redundant uploads when user navigates between steps without changing file |
| Non-blocking Publish | Users shouldn't wait for large file uploads; instills confidence and creative achievement |
| Mock API with USE_MOCK flag | Clean, easily replaceable once backend is ready |
| Expo Document Picker | Already using Expo framework; provides native file selection |
