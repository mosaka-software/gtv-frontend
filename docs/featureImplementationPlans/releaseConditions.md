# Episode Release Conditions Implementation Plan

## Overview
Add release conditions for episodes that allow creators to either release immediately or schedule for a future date. This affects two areas:
1. **Series Landing Page** - Show release status (Watch button vs Unreleased pill)
2. **Create Episode Flow** - Add release condition selector with optional date picker

---

## Files to Modify

### 1. Episode Service (API Layer)
**File:** `services/episode/episode.service.ts`

- Add `ReleaseType` type: `'immediate' | 'date'`
- Update `Episode` interface with new fields:
  - `release_type`, `release_kwargs`, `released`, `released_ts`
- Update `CreateEpisodePayload` with:
  - `release_type`, `release_params`
- Add helper functions: `parseReleaseKwargs()`, `formatScheduledDate()`

### 2. Form Data Types
**File:** `screens/CreateEpisodeScreen/CreateEpisodeScreen.types.ts`

- Add to `EpisodeFormData`:
  - `releaseType: ReleaseType` (default: 'immediate')
  - `scheduledReleaseDate: Date | null`

### 3. Upload Episode Types
**File:** `modules/UploadEpisode/UploadEpisode.types.ts`

- Add release fields to `UploadEpisodeData` interface

### 4. CMS Strings
**File:** `data/CmsStrings.ts`

- Add `releaseCondition` strings under `episode`:
  - `label`, `placeholder`, `datePickerLabel`, `datePickerPlaceholder`
- Add `releaseTypes` to `dropdownOptions`:
  - `[{ label: 'Immediate Release', value: 'immediate' }, { label: 'Scheduled Date', value: 'date' }]`

### 5. Upload Episode Form UI
**File:** `modules/UploadEpisode/UploadEpisode.tsx`

- Import `DateTimePicker` component
- Add `Dropdown` for release condition (after Description field)
- Conditionally render `DateTimePicker` when `releaseType === 'date'`

### 6. Create Episode Hook
**File:** `screens/CreateEpisodeScreen/useCreateEpisodeScreen.ts`

- Update initial state with `releaseType: 'immediate'`, `scheduledReleaseDate: null`
- Add validation: require date if `releaseType === 'date'`, must be future date
- Build `release_params` JSON string in publish payload

### 7. Episode Review Step
**File:** `screens/CreateEpisodeScreen/components/EpisodeReviewStep.tsx`

- Display release condition in review (e.g., "Immediate Release" or "Scheduled: Jan 15, 2026, 3:00 PM")

### 8. Episode Tile Types
**File:** `components/shared/EpisodeTile/EpisodeTile.types.ts`

- Add props: `released`, `releasedTs`, `releaseType`, `releaseKwargs`

### 9. Episode Tile Styles
**File:** `components/shared/EpisodeTile/EpisodeTile.styles.ts`

- Add styles for: `actionContainer`, `watchButton`, `watchButtonText`, `unreleasedPill`, `unreleasedText`, `releaseDateLabel`

### 10. Episode Tile Component
**File:** `components/shared/EpisodeTile/EpisodeTile.tsx`

- Add release status UI on the right side:
  - Released: "Watch" button (accent color)
  - Unreleased: "Unreleased" pill + date label underneath
- Disable press for unreleased episodes

### 11. Series Home Screen
**File:** `screens/SeriesHomeScreen/SeriesHomeScreen.tsx`

- Pass new props to `EpisodeTile`: `released`, `releasedTs`, `releaseType`, `releaseKwargs`

---

## Implementation Order

1. **Episode Service** - Update types and add helpers
2. **Form Types** - Add release fields to form data
3. **CMS Strings** - Add labels and dropdown options
4. **Upload Form** - Add Dropdown + DateTimePicker
5. **Hook Logic** - Initial state, validation, payload building
6. **Review Step** - Display release condition
7. **Episode Tile** - Types, styles, component UI
8. **Series Home** - Pass new props

---

## Verification

1. **Create Episode Flow:**
   - Select "Immediate Release" (default) and publish - verify payload has `release_type: "immediate"`, `release_params: "{}"`
   - Select "Scheduled Date", pick future date, publish - verify payload has `release_type: "date"`, `release_params: '{"scheduled_release_ts": ...}'`
   - Try to publish with "Scheduled Date" but no date selected - should show validation error

2. **Series Landing Page:**
   - View series with released episodes - should show "Watch" button, tappable
   - View series with unreleased episodes - should show "Unreleased" pill with date, not tappable
