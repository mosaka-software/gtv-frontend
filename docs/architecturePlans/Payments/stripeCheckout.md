# Stripe App-to-Web Checkout Integration Plan

## Overview
Integrate Stripe Checkout for per-episode purchases using the app-to-web flow on both iOS and Android. Users tap "Buy" on an episode, get redirected to Stripe Checkout in the browser, complete payment, and return to the app.

## Flow
```
User taps "Buy $X" on episode
    ↓
App calls backend: POST /checkout/create-session { payload }
    ↓
Backend creates Stripe Checkout Session, returns { url }
    ↓
App opens URL in browser (expo-web-browser)
    ↓
User completes payment on Stripe Checkout
    ↓
Stripe redirects to: vertvest://checkout/success?session_id=xxx
    ↓
App handles deep link, shows success state
    ↓
Backend receives webhook: checkout.session.completed
    ↓
Backend marks episode as purchased for user
```

---

## Client-Side Changes

### 1. Update Episode Model
**File:** `services/episode/episode.service.ts`

Add purchase-related fields:
```typescript
export interface Episode {
    // ... existing fields
    price: number | null;        // Price in cents (e.g., 499 = $4.99)
    currency: string;            // "usd"
    has_watch_access: boolean;   // Does current user have access to watch?
}
```

### 2. Create Payment Service
**File:** `services/payment/payment.service.ts` (new)

```typescript
// Content types for purchases
type ContentType = 'episode' | 'film' | 'merch' | 'digital_asset' | 'event_ticket';

interface CreateCheckoutSessionPayload {
    series_creator_id: number;  // Creator who owns the content
    user_id: number;            // User making the purchase
    content_id: number;         // episodeId, filmId, merchId, etc.
    content_title: string;      // Title shown on checkout page
    series_id: number;
    content_type: ContentType;  // Type of content being purchased
    price: number;              // Price in cents
    currency: string;           // "usd"
}

interface CheckoutSessionResponse {
    url: string;
    session_id: string;
}

export const paymentService = {
    createCheckoutSession: (payload: CreateCheckoutSessionPayload) =>
        apiClient.post<CheckoutSessionResponse>('/checkout/create-session', payload),
};
```

**Note:** For SeriesHomePage implementation, `content_type` will always be `"episode"` and `content_id` will be the `episode.id`.

### 3. Update EpisodeTile Component
**Files:**
- `components/shared/EpisodeTile/EpisodeTile.tsx`
- `components/shared/EpisodeTile/EpisodeTile.types.ts`
- `components/shared/EpisodeTile/EpisodeTile.styles.ts`

Add new props and states:
- `price: number | null`
- `currency: string`
- `hasWatchAccess: boolean`
- `onBuyPress?: (id: number) => void`

Display logic:
```
if (released && hasWatchAccess) → "Watch" button
if (released && !hasWatchAccess && price) → "Buy $X.XX" button
if (!released) → "Unreleased" pill with date
```

### 4. Add Buy Handler to SeriesHomeScreen
**File:** `screens/SeriesHomeScreen/SeriesHomeScreen.tsx`

**Dependencies needed:**
- `seriesCreatorId` - Need to add to series data or fetch from series API
- `currentUserId` - Need auth context or user hook (currently hardcoded as 123)

```typescript
const handleBuyPress = async (episode: Episode) => {
    try {
        const { url } = await paymentService.createCheckoutSession({
            series_creator_id: seriesCreatorId,  // From series data (TODO: add to series response)
            user_id: currentUserId,               // From auth context (TODO: replace hardcoded 123)
            content_id: episode.id,
            content_title: episode.title,
            series_id: seriesId,
            content_type: 'episode',
            price: episode.price!,
            currency: episode.currency,
        });
        await WebBrowser.openBrowserAsync(url);
    } catch (err) {
        Alert.alert('Error', 'Failed to start checkout');
    }
};
```

**Note:** For mocking, use hardcoded values:
- `series_creator_id: 1`
- `user_id: 123`

Pass to EpisodeTile:
```tsx
<EpisodeTile
    {...episodeProps}
    price={item.price}
    currency={item.currency}
    hasWatchAccess={item.has_watch_access}
    onBuyPress={() => handleBuyPress(item)}
/>
```

### 5. Handle Deep Link Return
**File:** `app/_layout.tsx` or create `hooks/useCheckoutReturn.ts`

Listen for return from Stripe:
```typescript
import * as Linking from 'expo-linking';

useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
        if (url.includes('checkout/success')) {
            // Parse session_id from URL
            // Show success message
            // Refetch episodes to update purchase status
        }
    });
    return () => subscription.remove();
}, []);
```

### 6. Configure Deep Link Routes
**File:** `app.json` - already has scheme "vertvest"

Add handling for checkout routes in app navigation.

---

## Backend Requirements (for your backend team)

### 1. Stripe Setup
- Install stripe library
- Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to env
- Create Stripe products/prices for episodes (or dynamically)

### 2. New Endpoints

**POST /checkout/create-session**
```python
# Request
{
    "series_creator_id": 456,
    "user_id": 123,
    "content_id": 789,              # episode.id in this case
    "content_title": "Episode 2",   # Shown on Stripe checkout page
    "series_id": 1,
    "content_type": "episode",
    "price": 299,                   # cents
    "currency": "usd"
}

# Response
{ "url": "https://checkout.stripe.com/...", "session_id": "cs_xxx" }
```

Creates Stripe Checkout Session with:
- `origin_context: "mobile_app"`
- `success_url: "vertvest://checkout/success?session_id={CHECKOUT_SESSION_ID}"`
- `customer`: Stripe customer ID for user (looked up from user_id)
- `line_items`: Price from payload, name from content_title
- `metadata`: content_type, content_id, series_id, series_creator_id for webhook processing

**POST /webhook/stripe**
Handle `checkout.session.completed`:
- Mark episode as purchased for user in database
- Store purchase record with session_id

### 3. Episode API Updates
**GET /episodes/{series_id}** should return:
- `price`, `currency` for each episode
- `has_watch_access` based on authenticated user

### 4. User-Stripe Customer Association
- Create Stripe Customer when user signs up
- Store `stripe_customer_id` on user record

---

## Mocking Strategy (Frontend Dev Without Backend)

Since backend is being developed in parallel, mock everything to unblock frontend:

### 1. Mock Episode Data
**File:** `data/mockEpisodes.ts` (new)

```typescript
export const MOCK_EPISODES: Episode[] = [
    {
        id: 1,
        series_id: 1,
        title: "Episode 1 - Pilot",
        description: "The beginning",
        released: true,
        release_type: "immediate",
        price: null,              // Free episode
        currency: "usd",
        has_watch_access: true,   // User has access
    },
    {
        id: 2,
        series_id: 1,
        title: "Episode 2 - The Journey",
        description: "Things get interesting",
        released: true,
        release_type: "immediate",
        price: 299,               // $2.99
        currency: "usd",
        has_watch_access: false,  // Needs to purchase
    },
    {
        id: 3,
        series_id: 1,
        title: "Episode 3 - Coming Soon",
        description: "The finale",
        released: false,
        release_type: "date",
        release_kwargs: '{"scheduled_release_ts": 1739000000}',
        price: 499,               // $4.99
        currency: "usd",
        has_watch_access: false,
    },
];
```

### 2. Mock Payment Service
**File:** `services/payment/payment.service.ts`

```typescript
// Use Stripe's test checkout page for mocking
const MOCK_CHECKOUT_URL = "https://checkout.stripe.com/c/pay/cs_test_mock";

const mockCreateCheckoutSession = async (
    payload: CreateCheckoutSessionPayload
): Promise<CheckoutSessionResponse> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Log payload for debugging
    console.log('Mock checkout payload:', payload);

    // Return mock checkout URL
    return {
        url: MOCK_CHECKOUT_URL,
        session_id: `cs_test_${payload.content_type}_${payload.content_id}_${Date.now()}`,
    };
};
```

### 3. Mock Hook for Episodes
**File:** `screens/SeriesHomeScreen/useSeriesHomeScreen.ts`

Add a flag to use mock data:
```typescript
const USE_MOCK_DATA = __DEV__; // Use mock in development

// In the hook:
if (USE_MOCK_DATA) {
    setEpisodes(MOCK_EPISODES.filter(ep => ep.series_id === seriesId));
    return;
}
// Otherwise call real API
```

### 4. Test Deep Link Return
Since Stripe's mock page won't redirect to your app, test deep linking manually:

```bash
# On iOS Simulator
xcrun simctl openurl booted "vertvest://checkout/success?session_id=cs_test_123"

# On Android Emulator
adb shell am start -a android.intent.action.VIEW -d "vertvest://checkout/success?session_id=cs_test_123"
```

### 5. Toggle for Mock vs Real
**File:** `services/payment/payment.service.ts`

```typescript
const USE_MOCK_PAYMENT = __DEV__ && !process.env.EXPO_PUBLIC_USE_REAL_PAYMENTS;

export const paymentService = {
    createCheckoutSession: async (payload: CreateCheckoutSessionPayload) => {
        if (USE_MOCK_PAYMENT) {
            return mockCreateCheckoutSession(payload);
        }
        return apiClient.post<CheckoutSessionResponse>('/checkout/create-session', payload);
    },
};
```

---

## Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `services/payment/payment.service.ts` | Create | Checkout session API + mock |
| `services/payment/index.ts` | Create | Export payment service |
| `services/index.ts` | Modify | Add payment service export |
| `services/episode/episode.service.ts` | Modify | Add price/access fields |
| `data/mockEpisodes.ts` | Create | Mock episode data for dev |
| `components/shared/EpisodeTile/EpisodeTile.tsx` | Modify | Add Buy button state |
| `components/shared/EpisodeTile/EpisodeTile.types.ts` | Modify | Add price/access props |
| `components/shared/EpisodeTile/EpisodeTile.styles.ts` | Modify | Add buy button styles |
| `screens/SeriesHomeScreen/SeriesHomeScreen.tsx` | Modify | Add handleBuyPress |
| `screens/SeriesHomeScreen/useSeriesHomeScreen.ts` | Modify | Add mock data toggle |
| `app/_layout.tsx` | Modify | Add deep link handler |
| `utils/formatPrice.ts` | Create | Format cents to $X.XX |

---

## Implementation Order

1. **Payment Service** - Create API client for checkout
2. **Episode Model** - Add price/purchase fields
3. **Price Formatter** - Utility to display prices
4. **EpisodeTile** - Add Buy button UI
5. **SeriesHomeScreen** - Wire up buy handler with expo-web-browser
6. **Deep Link Handler** - Handle return from checkout
7. **Testing** - Test with Stripe test cards

---

## Verification

### With Mocks (Frontend Dev Phase)
1. **UI States Test:**
   - Episode with `has_watch_access: true` shows "Watch" button
   - Episode with `has_watch_access: false` + price shows "Buy $X.XX" button
   - Unreleased episode shows "Unreleased" pill

2. **Buy Flow Test (Mock):**
   - Tap "Buy $X.XX" on episode
   - Verify browser opens (Stripe test page)
   - Test deep link return manually via CLI command
   - Verify success handling works

### With Real Backend
1. **Full Buy Flow Test:**
   - Tap "Buy $X.XX" on an unpurchased episode
   - Verify browser opens to Stripe Checkout
   - Complete payment with test card 4242 4242 4242 4242
   - Verify redirect back to app
   - Verify episode now shows "Watch" button

2. **Edge Cases:**
   - User cancels checkout (just closes browser)
   - User already has watch access
   - Episode has no price (free content)
   - Network error during checkout creation

---

## Dependencies to Add

```bash
# expo-web-browser is already installed
# No new dependencies needed for client
```

## Environment Variables Needed

```
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```
(Only needed if we add Stripe SDK later for advanced features)
