# Plan: SeriesHomeScreen Implementation

## Overview
Build a SeriesHomeScreen that displays a series spotlight hero, swipeable tabs (Watch & Economy), and a list of episodes.

## Screen Props
```typescript
interface SeriesHomeScreenProps {
    seriesId: number;
    seriesTitle: string;
    seriesDescription: string;
}
```

## Components to Create

### 1. SpotlightHero (`components/shared/SpotlightHero/`)
- Displays thumbnail with play button overlay
- Series title (bottom-left)
- Series description (below title)
- Props: `thumbnailUri`, `title`, `description`, `onPlayPress`

### 2. TabView (`components/shared/TabView/`)
- Instagram-style swipeable + tappable tabs
- Uses `react-native-pager-view` for swipe gestures
- Props: `tabs: { icon: ReactNode, content: ReactNode }[]`
- Tab headers with icons, underline indicator for active tab

### 3. EpisodeTile (`components/shared/EpisodeTile/`)
- Displays episode info in a list item format
- Props: `id`, `title`, `description`, `onPress`

### 4. SeriesHomeScreen (`screens/SeriesHomeScreen/`)
- Main screen composing all components
- Files: `SeriesHomeScreen.tsx`, `useSeriesHomeScreen.ts`, `*.styles.ts`, `*.types.ts`

## API Updates

### Update Episode Service (`services/episode/episode.service.ts`)
```typescript
// Change endpoint from /series/${seriesId}/episodes to:
getEpisodesBySeriesId: (seriesId: number) =>
    apiClient.get<Episode[]>(`/episodes/${seriesId}`),
```

## File Structure

```
screens/SeriesHomeScreen/
├── SeriesHomeScreen.tsx
├── SeriesHomeScreen.styles.ts
├── SeriesHomeScreen.types.ts
├── useSeriesHomeScreen.ts
└── index.ts

components/shared/SpotlightHero/
├── SpotlightHero.tsx
├── SpotlightHero.styles.ts
├── SpotlightHero.types.ts
└── index.ts

components/shared/TabView/
├── TabView.tsx
├── TabView.styles.ts
├── TabView.types.ts
└── index.ts

components/shared/EpisodeTile/
├── EpisodeTile.tsx
├── EpisodeTile.styles.ts
├── EpisodeTile.types.ts
└── index.ts
```

## Implementation Order

1. **Update Episode Service** - Fix endpoint to `/episodes/{series_id}`
2. **EpisodeTile** - Simple component, no dependencies
3. **SpotlightHero** - Simple component, no dependencies
4. **TabView** - Shared tab component with swipe + tap
5. **useSeriesHomeScreen** - Hook to fetch episodes, manage state
6. **SeriesHomeScreen** - Compose all components

## Tab Configuration
| Tab | Icon | Content |
|-----|------|---------|
| Watch | TV icon (📺) | FlatList of EpisodeTile components |
| Economy | Money icon (💰) | "Coming soon" placeholder |

## Data Flow
1. Screen mounts with `seriesId`, `seriesTitle`, `seriesDescription`
2. `useSeriesHomeScreen` calls `episodeService.getEpisodesBySeriesId(seriesId)`
3. First episode used for SpotlightHero thumbnail
4. Episodes array rendered as EpisodeTile list in Watch tab

## Dependencies
- `react-native-pager-view` - for swipeable tabs (may need to install)
