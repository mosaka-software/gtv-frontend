# Guillotine

A platform for independent film & episodic content — mobile app + web app in a Turborepo monorepo.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo (npm workspaces) |
| Mobile | React Native / Expo 54 (Expo Router) |
| Web | Next.js 15 (App Router) |
| Styling (web) | Tailwind CSS v4 |
| State (web) | TanStack Query v5 + React Context |
| Video (web) | hls.js + native `<video>` |
| Auth | Supabase (email/password) |
| Payments | Stripe Connect + Stripe Checkout |
| Video hosting | Bunny CDN (TUS uploads) |
| API | Guillotine API (Railway) |

## Project Structure

```
vert-vest/
├── turbo.json
├── package.json                    # workspace root
├── packages/
│   └── shared/                     # @guillotine/shared
│       └── src/
│           ├── lib/                # Supabase client (factory pattern)
│           ├── services/           # API services (series, episode, video, profile, payment)
│           ├── hooks/              # useAuth, useStripeStatus
│           ├── utils/              # formatPrice, auth helpers
│           ├── data/               # CmsStrings
│           └── styles/             # NOTION palette, glass colors
├── apps/
│   ├── mobile/                     # Expo app
│   │   ├── app/                    # Expo Router (file-based routing)
│   │   ├── components/
│   │   ├── screens/
│   │   ├── services/               # Re-exports from @guillotine/shared + mobile-only (useVideoUpload)
│   │   └── ...
│   └── web/                        # Next.js app
│       └── src/
│           ├── app/                # App Router pages
│           │   ├── series/[id]/    # Series landing (SSR + OG tags)
│           │   ├── (auth)/         # Sign-in / sign-up
│           │   ├── checkout/       # Post-purchase
│           │   └── api/og/         # Dynamic OG image generation
│           ├── components/         # layout, series, video, auth, payment, shared
│           ├── providers/          # QueryProvider, AuthProvider
│           ├── queries/            # TanStack Query hooks
│           └── hooks/              # useVideoPlayer (hls.js), useMediaQuery
```

## Prerequisites

- Node.js v18+
- npm
- Expo Go app on your device (for mobile testing)

## Setup

### 1. Install dependencies

From the repo root:

```bash
npm install
```

This installs dependencies for all workspaces (root, shared, mobile, web).

### 2. Environment variables

**Mobile** — create `apps/mobile/.env`:

```
EXPO_PUBLIC_SUPABASE_URL=<your-supabase-url>
EXPO_PUBLIC_SUPABASE_KEY=<your-supabase-anon-key>
```

**Web** — create `apps/web/.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_KEY=<your-supabase-anon-key>
NEXT_PUBLIC_API_URL=https://gtv-backend-staging.up.railway.app
NEXT_PUBLIC_USE_MOCK=false
```

Ask a teammate for the Supabase keys, or pull them from the Railway environment.

To run against a **local backend**, also create `apps/web/.env.localdev`:

```
NEXT_PUBLIC_API_URL=http://localhost:5001
```

This file is loaded on top of `.env.local` by `dev:local` and overrides the API URL only. See the [backend README](../gtv-backend/README.md) for how to run the backend locally.

## Running Locally

### Web app

There are three dev commands depending on which backend you want to target:

| Command | Backend | When to use |
|---------|---------|-------------|
| `npm run dev` | staging (`gtv-backend-staging.up.railway.app`) | Default — uses `.env.local` |
| `npm run dev:local` | local (`localhost:5001`) | When running the backend locally |
| `npm run dev:staging` | staging | Explicit staging via `.env.staging` |

```bash
# Against staging backend (default)
npm run dev

# Against local backend (requires backend running on port 5001)
npm run dev:local
```

Opens at `http://localhost:3000`.

### Mobile app

```bash
npm run dev:mobile
```

Then press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with Expo Go.

### Build web for production

```bash
npm run build:web
```

## Key URLs (web)

| Route | Description |
|-------|-------------|
| `/` | Home — series discovery grid |
| `/series/[id]` | Series landing page (SSR, OG tags) |
| `/series/[id]/episode/[episodeId]` | Episode page (SSR, OG tags, video player) |
| `/sign-in` | Authentication |
| `/sign-up` | Account creation |
| `/checkout/success` | Post-purchase confirmation |
| `/api/og/series/[id]` | Dynamic OG image for series |
| `/api/og/series/[id]/episode/[episodeId]` | Dynamic OG image for episode |

## Shared Package (`@guillotine/shared`)

Pure TypeScript code shared between mobile and web. No React Native dependencies.

The shared Supabase client uses a factory pattern — each app initializes it at startup:

```typescript
import { initSupabase } from '@guillotine/shared';
initSupabase(url, key);
```

Services, hooks, utils, and styles are then available via:

```typescript
import { seriesService, episodeService, useAuth, formatPrice, NOTION } from '@guillotine/shared';
```

For server components (Next.js), import from subpaths to avoid pulling in React hooks:

```typescript
import type { Series } from '@guillotine/shared/services/series';
```
