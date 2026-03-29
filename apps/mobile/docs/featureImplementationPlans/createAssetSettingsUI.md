# Implementation Plan: Create Sellable Assets UI (Digital & Experiential)

## Summary

Build the Settings step UI for Digital and Experiential assets with:
- Parent series dropdown (using real data from `useSeriesOptions`)
- Common fields: display name, description, price, quantity (optional → unlimited if empty)
- Digital-specific: Optional thumbnail upload
- Experiential-specific: Date/time picker, experience type toggle (in-person/virtual), location/video conferencing options
- Review step with 3-button navigation: Back, Save as Draft, Publish
- Asset states: Draft, Published, Disabled

**Out of scope:** Physical assets (disabled for beta), Custom assets (fast-follow)

---

## New Components to Create

### 1. `components/shared/SegmentedControl/`
Segmented control component for in-person vs virtual selection (iOS-style).
- Props: `options: string[]`, `selectedIndex: number`, `onChange: (index: number) => void`
- Visual: Two side-by-side buttons, selected one highlighted with accent color

### 2. `components/shared/Checkbox/`
Checkbox component for "Use platform video conferencing" option.
- Props: `checked: boolean`, `onToggle: () => void`, `label: string`

### 3. `components/shared/DateTimePicker/`
Wrapper around `@react-native-community/datetimepicker` for event scheduling.
- Props: `date: Date | null`, `onChange: (date: Date) => void`, `label: string`
- Shows formatted date/time, opens native picker on press

---

## Files to Modify

### 1. `screens/CreateAssetScreen/CreateAssetScreen.types.ts`
Expand `AssetFormData` interface:
```typescript
export enum AssetStatus {
    DRAFT = 'draft',
    PUBLISHED = 'published',
    DISABLED = 'disabled',
}

export enum ExperienceType {
    IN_PERSON = 'in_person',
    VIRTUAL = 'virtual',
}

export interface AssetFormData {
    assetType: AssetType | null;
    selectedSeriesId: string;

    // Common fields
    displayName: string;
    description: string;
    price: string;
    quantity: string;  // Empty string = unlimited

    // Digital-specific
    thumbnailUri: string | null;

    // Experiential-specific
    eventDate: Date | null;
    experienceType: ExperienceType;
    location: string;  // For in-person
    usePlatformVideoConferencing: boolean;  // For virtual
}
```

### 2. `screens/CreateAssetScreen/components/AssetSettingsStep.tsx`
- Import `useSeriesOptions` from `@/modules/UploadEpisode`
- Add common form fields (FreeTextInput for name, description, price, quantity)
- Conditionally render Digital-specific UI (MediaUpload for thumbnail)
- Conditionally render Experiential-specific UI (DateTimePicker, Toggle, location/conferencing options)

### 3. `screens/CreateAssetScreen/components/AssetReviewStep.tsx`
- Display all entered data for review
- Show "Quantity: Unlimited" if quantity field is empty

### 4. `components/shared/ButtonNavigation/`
Add support for 3-button layout:
- New prop: `showDraftButton?: boolean`
- New callback: `onSaveDraft?: () => void`
- Layout: Back | Save as Draft | Publish

### 5. `screens/CreateAssetScreen/CreateAssetScreen.tsx`
- Pass draft/publish handlers to ButtonNavigation
- Integrate new form state

---

## Implementation Order

| # | Task | Files |
|---|------|-------|
| 1 | Install `@react-native-community/datetimepicker` | `package.json` |
| 2 | Create SegmentedControl component | `components/shared/SegmentedControl/` |
| 3 | Create Checkbox component | `components/shared/Checkbox/` |
| 4 | Create DateTimePicker wrapper | `components/shared/DateTimePicker/` |
| 5 | Expand AssetFormData types | `CreateAssetScreen.types.ts` |
| 6 | Update AssetTypeStep to disable Physical | `AssetTypeStep.tsx` |
| 7 | Update AssetSettingsStep with common fields | `AssetSettingsStep.tsx` |
| 8 | Add Digital-specific UI (thumbnail) | `AssetSettingsStep.tsx` |
| 9 | Add Experiential-specific UI (date, segmented control, location) | `AssetSettingsStep.tsx` |
| 10 | Update ButtonNavigation for 3 buttons | `ButtonNavigation.tsx`, `ButtonNavigation.types.ts` |
| 11 | Update AssetReviewStep with all fields | `AssetReviewStep.tsx` |
| 12 | Wire up CreateAssetScreen with new state | `CreateAssetScreen.tsx` |

---

## UI Layout

### Settings Step - Common Fields
```
┌─────────────────────────────────────────┐
│  [Digital/Experiential] Asset Settings  │
├─────────────────────────────────────────┤
│  Parent Series                          │
│  ┌─────────────────────────────────┐    │
│  │ Select a series...          ▼   │    │
│  └─────────────────────────────────┘    │
│                                         │
│  Display Name                           │
│  ┌─────────────────────────────────┐    │
│  │ Enter display name...           │    │
│  └─────────────────────────────────┘    │
│                                         │
│  Description                            │
│  ┌─────────────────────────────────┐    │
│  │                                 │    │
│  │ Enter description...            │    │
│  │                                 │    │
│  └─────────────────────────────────┘    │
│                                         │
│  Price ($)                              │
│  ┌─────────────────────────────────┐    │
│  │ 0.00                            │    │
│  └─────────────────────────────────┘    │
│                                         │
│  Quantity (leave empty for unlimited)   │
│  ┌─────────────────────────────────┐    │
│  │                                 │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

### Settings Step - Digital Specific
```
│  Thumbnail (Optional)                   │
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐   │
│       📤                                │
│  │   Tap to upload thumbnail       │   │
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘   │
```

### Settings Step - Experiential Specific
```
│  Event Date & Time                      │
│  ┌─────────────────────────────────┐    │
│  │ 📅 Select date and time...      │    │
│  └─────────────────────────────────┘    │
│                                         │
│  Experience Type                        │
│  ┌────────────┬────────────────────┐    │
│  │ In-Person  │      Virtual       │    │ ← Segmented Control
│  └────────────┴────────────────────┘    │
│                                         │
│  [If In-Person:]                        │
│  Location                               │
│  ┌─────────────────────────────────┐    │
│  │ Enter venue address...          │    │
│  └─────────────────────────────────┘    │
│                                         │
│  [If Virtual:]                          │
│  ☑ Use platform video conferencing      │
```

### Review Step - Button Layout
```
│  ┌────────┐ ┌─────────────┐ ┌─────────┐ │
│  │  Back  │ │Save as Draft│ │ Publish │ │
│  └────────┘ └─────────────┘ └─────────┘ │
```

---

## Verification

1. **Series Dropdown Test:**
   - Select Digital or Experiential asset type
   - Dropdown should show real series from API (via useSeriesOptions)

2. **Common Fields Test:**
   - Enter display name, description, price
   - Leave quantity empty → should show "Unlimited" on review
   - Enter quantity → should show that number on review

3. **Digital Thumbnail Test:**
   - Select Digital asset
   - Tap thumbnail upload → file picker opens
   - Selected file name displays

4. **Experiential Date/Time Test:**
   - Select Experiential asset
   - Tap date picker → native picker opens
   - Selected date/time displays

5. **Experience Type Toggle Test:**
   - Toggle between In-Person and Virtual
   - In-Person: Location field appears
   - Virtual: Checkbox for platform conferencing appears

6. **3-Button Navigation Test:**
   - On Review step, see Back, Save as Draft, Publish
   - Save as Draft logs "Saving as draft" (placeholder for now)
   - Publish logs "Publishing" (placeholder for now)

---

## Design Decisions

- **Physical assets:** Show in type selection but disabled/grayed out with "Coming Soon" indicator
- **Experience type toggle:** Segmented control style (two side-by-side buttons)
- **Price input:** Plain numeric field, formatting handled on display

## Notes

- Custom assets are a fast-follow (not in this implementation)
- Asset services and API integration are not in scope - just UI and local state
