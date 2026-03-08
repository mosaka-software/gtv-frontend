# Add Fundraise & Private Release Types

## Context
Expanding the episode release system beyond "Immediate" and "Scheduled Date" to include:
- **Fundraise**: Episode unlocks when the series hits a revenue threshold (dollar amount input)
- **Private**: Creator manually controls visibility via a hidden/visible toggle

## Key Decisions
- Convert `ReleaseType` from a string union to an **enum** for type safety
- Dropdown options reference enum values directly
- `fundraisingGoal` stored as **string** in form state (consistent with `price` field), converted to cents on publish

## Files to Modify

### 1. `services/episode/episode.service.ts`
- Replace `type ReleaseType = 'immediate' | 'date'` with:
  ```ts
  export enum ReleaseType {
    IMMEDIATE = 'immediate',
    DATE = 'date',
    FUNDRAISE = 'fundraise',
    PRIVATE = 'private',
  }
  ```
- Add to `CreateEpisodePayload`:
  - `hidden: boolean`
  - `// fundraising_goal: number` (commented out until backend ready)

### 2. `data/CmsStrings.ts`
- Import `ReleaseType` enum
- Update `releaseTypes` dropdown options to use enum values:
  ```ts
  releaseTypes: [
    { label: 'Immediate Release', value: ReleaseType.IMMEDIATE },
    { label: 'Scheduled Date', value: ReleaseType.DATE },
    { label: 'Fundraise', value: ReleaseType.FUNDRAISE },
    { label: 'Private', value: ReleaseType.PRIVATE },
  ]
  ```
- Add strings for fundraise input and private toggle under `episode.releaseCondition`

### 3. `screens/CreateEpisodeScreen/CreateEpisodeScreen.types.ts`
- Add to `EpisodeFormData`: `fundraisingGoal: string`, `isHidden: boolean`

### 4. `modules/UploadEpisode/UploadEpisode.types.ts`
- Add to `UploadEpisodeData`: `fundraisingGoal: string`, `isHidden: boolean`

### 5. `modules/UploadEpisode/UploadEpisode.tsx`
- Update `onChange` for release dropdown to clear irrelevant fields on switch
- Add conditional renders below existing DateTimePicker block:
  - `fundraise`: `FreeTextInput` for dollar amount (reuse price formatting logic)
  - `private`: `Checkbox` for "Hide this episode" (default checked/hidden)

### 6. `screens/CreateEpisodeScreen/useCreateEpisodeScreen.ts`
- Add `fundraisingGoal: ''`, `isHidden: true` to initial state
- Update `buildReleaseParams` for 'fundraise' and 'private'
- In publish payload: add `hidden` field (true when private + isHidden, false otherwise), add commented-out `fundraising_goal`

### 7. `screens/CreateEpisodeScreen/CreateEpisodeScreen.tsx`
- Pass `fundraisingGoal` and `isHidden` through UploadEpisode data prop

### 8. `screens/CreateEpisodeScreen/components/EpisodeReviewStep.tsx`
- Update `formatReleaseCondition` to handle 'fundraise' (show goal) and 'private' (show hidden/visible)
- Update type annotation to use `ReleaseType` enum

### 9. All files importing `ReleaseType`
- Update string literal comparisons to use enum values (e.g., `'immediate'` → `ReleaseType.IMMEDIATE`)

## Verification
- Select each release type and confirm correct conditional input appears
- Switch between types and verify fields reset
- Review step shows correct info for each type
- Console log publish payload to verify new fields
