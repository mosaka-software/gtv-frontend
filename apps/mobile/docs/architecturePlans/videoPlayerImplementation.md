# Architecture Plan: HLS Video Player with expo-av

## Overview

Native video playback system using `expo-av` to stream HLS video content from Bunny.net CDN. This approach provides full control over the player UI, native performance, and a consistent design language with the rest of the app.

## Why This Approach

| Consideration | WebView Embed | Native HLS (this plan) |
|---------------|---------------|------------------------|
| Performance | WebView overhead | Native, smooth |
| UI Control | Bunny's player UI | Full custom control |
| Design Consistency | Looks like embedded web | Matches app design |
| Offline Support | Not possible | Possible with expo-av |
| Complexity | Low | Medium |

We're choosing native HLS for the better user experience and long-term flexibility.

## Bunny.net URL Structure

### Embed Player (what backend currently uses)
```
https://player.mediadelivery.net/embed/{libraryId}/{videoId}?autoplay=true&...
```

### Direct HLS Stream (what we'll use)
```
https://vz-{pullZone}.b-cdn.net/{videoId}/playlist.m3u8
```

### Signed HLS URL (for protected content)
```
https://vz-{pullZone}.b-cdn.net/{videoId}/playlist.m3u8?token={token}&expires={timestamp}
```

> **Note:** Confirm exact URL format with your Bunny.net dashboard. The `pullZone` and URL structure may vary based on your configuration.

## Components to Create

### 1. VideoPlayer (`components/shared/VideoPlayer/`)

Core video player component wrapping `expo-av`'s Video component.

**Responsibilities:**
- Load and play HLS streams
- Manage playback state (playing, paused, buffering)
- Expose callbacks for state changes
- Handle errors gracefully

**Props:**
```typescript
interface VideoPlayerProps {
    uri: string;                          // HLS URL (signed or unsigned)
    autoPlay?: boolean;                   // Start playing immediately
    onPlaybackStatusUpdate?: (status: AVPlaybackStatus) => void;
    onError?: (error: string) => void;
    onLoad?: () => void;
}
```

### 2. VideoControls (`components/shared/VideoPlayer/VideoControls.tsx`)

Custom overlay controls for the video player.

**Controls to include:**
| Control | Description |
|---------|-------------|
| Play/Pause | Central toggle button |
| Progress Bar | Horizontal slider to seek |
| Time Display | `0:00 / 3:45` format |
| Loading Spinner | Shown while buffering |

**Props:**
```typescript
interface VideoControlsProps {
    isPlaying: boolean;
    isBuffering: boolean;
    currentTime: number;                  // milliseconds
    duration: number;                     // milliseconds
    onPlayPause: () => void;
    onSeek: (positionMillis: number) => void;
}
```

### 3. VideoPlayerModal (`components/shared/VideoPlayerModal/`)

Fullscreen modal that wraps VideoPlayer + VideoControls.

**Responsibilities:**
- Present video in fullscreen
- Handle orientation (lock to landscape optional)
- Close button to dismiss
- Pass video URL and manage modal visibility

**Props:**
```typescript
interface VideoPlayerModalProps {
    visible: boolean;
    videoUri: string;
    onClose: () => void;
}
```

## File Structure

```
components/shared/VideoPlayer/
├── VideoPlayer.tsx           # expo-av Video wrapper
├── VideoPlayer.styles.ts
├── VideoPlayer.types.ts
├── VideoControls.tsx         # Play, pause, seek, progress
├── VideoControls.styles.ts
├── VideoControls.types.ts
└── index.ts

components/shared/VideoPlayerModal/
├── VideoPlayerModal.tsx      # Fullscreen modal container
├── VideoPlayerModal.styles.ts
├── VideoPlayerModal.types.ts
└── index.ts
```

## Type Definitions

### Full Types File (`VideoPlayer.types.ts`)
```typescript
import type { AVPlaybackStatus } from 'expo-av';

export interface VideoPlayerProps {
    uri: string;
    autoPlay?: boolean;
    onPlaybackStatusUpdate?: (status: AVPlaybackStatus) => void;
    onError?: (error: string) => void;
    onLoad?: () => void;
}

export interface VideoControlsProps {
    isPlaying: boolean;
    isBuffering: boolean;
    currentTime: number;
    duration: number;
    onPlayPause: () => void;
    onSeek: (positionMillis: number) => void;
}

export interface VideoPlayerModalProps {
    visible: boolean;
    videoUri: string;
    onClose: () => void;
}

// Helper type for parsed playback status
export interface PlaybackState {
    isPlaying: boolean;
    isBuffering: boolean;
    currentTime: number;
    duration: number;
    didJustFinish: boolean;
}
```

## Data Model Updates

### Episode Model
Add `video_url` field to store the HLS stream URL.

```typescript
// services/episode/episode.service.ts
export interface Episode {
    id: number;
    series_id: number;
    title: string;
    description: string;
    video_url: string;      // <-- NEW: HLS URL from Bunny.net
    thumbnail_url?: string; // <-- OPTIONAL: Episode thumbnail
    created_at: string;
}
```

> **Backend requirement:** The backend should return the HLS URL (signed if needed) for each episode.

## Implementation Order

### Phase 1: Core Video Player
1. **Install expo-av** - `yarn add expo-av`
2. **VideoPlayer component** - Basic expo-av wrapper that plays HLS
3. **Test with hardcoded URL** - Verify HLS playback works

### Phase 2: Custom Controls
4. **VideoControls component** - Play/pause, progress bar, time display
5. **Integrate controls with VideoPlayer** - Wire up state and callbacks
6. **Polish UI** - Styling, animations, loading states

### Phase 3: Modal & Integration
7. **VideoPlayerModal component** - Fullscreen modal wrapper
8. **Update SpotlightHero** - Add `onPlayPress` that opens modal
9. **Update useSeriesHomeScreen** - Pass video URL from spotlight episode
10. **Update Episode model** - Ensure video_url flows through

### Phase 4: Edge Cases
11. **Error handling** - Network errors, invalid URLs, playback failures
12. **Buffering states** - Show spinner when buffering
13. **Signed URL expiration** - Handle token expiry gracefully (future)

## Integration Points

### SpotlightHero
Currently has `onPlayPress` callback. Will trigger opening `VideoPlayerModal`.

```typescript
// In SeriesHomeScreen.tsx
const [videoModalVisible, setVideoModalVisible] = useState(false);

<SpotlightHero
    thumbnailUri={spotlightEpisode?.thumbnail_url}
    title={seriesTitle}
    description={seriesDescription}
    onPlayPress={() => setVideoModalVisible(true)}
/>

<VideoPlayerModal
    visible={videoModalVisible}
    videoUri={spotlightEpisode?.video_url || ''}
    onClose={() => setVideoModalVisible(false)}
/>
```

### EpisodeTile
Can also trigger video playback when an episode is tapped.

```typescript
<EpisodeTile
    {...episode}
    onPress={() => openVideoModal(episode.video_url)}
/>
```

## Dependencies

| Package | Purpose | Install Command |
|---------|---------|-----------------|
| expo-av | Video/audio playback | `yarn add expo-av` |
| @react-native-community/slider | Progress bar seek | `yarn add @react-native-community/slider` |

## expo-av Key APIs

### Video Component
```typescript
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';

<Video
    ref={videoRef}
    source={{ uri: hlsUrl }}
    resizeMode={ResizeMode.CONTAIN}
    shouldPlay={autoPlay}
    onPlaybackStatusUpdate={handleStatusUpdate}
    onError={handleError}
    style={styles.video}
/>
```

### Playback Control Methods
```typescript
const videoRef = useRef<Video>(null);

// Play/Pause
await videoRef.current?.playAsync();
await videoRef.current?.pauseAsync();

// Seek to position (milliseconds)
await videoRef.current?.setPositionAsync(positionMillis);

// Get current status
const status = await videoRef.current?.getStatusAsync();
```

### Parsing AVPlaybackStatus
```typescript
const parsePlaybackStatus = (status: AVPlaybackStatus): PlaybackState | null => {
    if (!status.isLoaded) {
        return null;
    }
    return {
        isPlaying: status.isPlaying,
        isBuffering: status.isBuffering,
        currentTime: status.positionMillis,
        duration: status.durationMillis || 0,
        didJustFinish: status.didJustFinish,
    };
};
```

## Edge Cases & Error Handling

### Network Errors
- Show error message overlay
- Provide "Retry" button to reload video

### Buffering
- Show loading spinner overlay
- Don't hide controls during buffer

### Video Load Failure
- Fallback to error state
- Log error for debugging

### Signed URL Expiration
- If playback fails with auth error mid-stream:
  - Option A: Fetch fresh URL and reload
  - Option B: Show "Session expired" and prompt to replay
- Set reasonable token expiration (4-6 hours recommended)

### User Exits During Playback
- Pause video when modal closes
- Clean up video ref to prevent memory leaks

## Future Enhancements (Out of Scope)

- Picture-in-Picture mode
- Background audio playback
- Download for offline viewing
- Chromecast/AirPlay support
- Quality selector (multiple HLS renditions)
- Skip intro / chapters

## Testing Checklist

- [ ] HLS stream loads and plays
- [ ] Play/pause works correctly
- [ ] Seek bar updates as video plays
- [ ] Seeking to position works
- [ ] Buffering spinner appears when needed
- [ ] Modal opens/closes cleanly
- [ ] Video pauses when modal closes
- [ ] Error state displays on failure
- [ ] Works with signed URLs
- [ ] Controls auto-hide after inactivity (optional)
