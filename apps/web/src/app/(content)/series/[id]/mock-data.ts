import type { Series } from '@guillotine/shared/services/series';
import type { Episode } from '@guillotine/shared/services/episode';
import { ReleaseType } from '@guillotine/shared/services/episode';

/**
 * Dummy thumbnails used as placeholder hero/cover images (same approach as mobile).
 * Replace with real cover_image URLs once the Series model supports them.
 */
export const MOCK_THUMBNAILS: Record<string, string> = {
    '7': 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=1200&q=80',
    '8': 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=1200&q=80',
};

export const MOCK_SERIES: Record<string, Series> = {
    '7': {
        id: 7,
        owner_id: 'mock-owner-001',
        title: 'The Glass Hour',
        description:
            'A slow-burn thriller following a disgraced architect who discovers that the brutalist housing complex she designed is being used as a front for an underground network. Six episodes of tension, concrete, and moral compromise.',
        created_ts: '2025-11-01T00:00:00Z',
        slug: 'the-glass-hour',
        status: 'active',
        fundraise_baseline: null,
        seasons: '["Season 1"]',
    },
    '8': {
        id: 8,
        owner_id: 'mock-owner-002',
        title: 'Phantom Frequency',
        description:
            'An experimental docuseries about pirate radio stations across Latin America. Each episode tunes into a different city, a different signal, a different story hiding in the static.',
        created_ts: '2025-12-15T00:00:00Z',
        slug: 'phantom-frequency',
        status: 'active',
        fundraise_baseline: null,
        seasons: '["Season 1"]',
    },
};

export const MOCK_EPISODES: Record<string, Episode[]> = {
    '7': [
        {
            id: 1,
            series_id: 7,
            title: 'Foundation',
            description:
                'Elena Vargas returns to Caracas to accept an award for the Bloque Libertador complex — only to find the building has taken on a life she never intended.',
            created_at: '2025-11-01T00:00:00Z',
            release_type: ReleaseType.IMMEDIATE,
            release_kwargs: '{}',
            released: true,
            released_ts: 1730505600,
            season: 'Season 1',
            hidden: false,
            price: 299,
            currency: 'usd',
            has_access: false,
        },
        {
            id: 2,
            series_id: 7,
            title: 'Load-Bearing',
            description:
                'A late-night encounter in the parking structure forces Elena to question who really commissioned the building\'s renovation.',
            created_at: '2025-11-08T00:00:00Z',
            release_type: ReleaseType.IMMEDIATE,
            release_kwargs: '{}',
            released: true,
            released_ts: 1731110400,
            season: 'Season 1',
            hidden: false,
            price: 299,
            currency: 'usd',
            has_access: false,
        },
        {
            id: 3,
            series_id: 7,
            title: 'Cantilever',
            description:
                'Elena traces the funding trail to a shell company in Panama. Meanwhile, residents of Bloque Libertador begin disappearing.',
            created_at: '2025-11-15T00:00:00Z',
            release_type: ReleaseType.FUNDRAISE,
            release_kwargs: '{"fundraise_amount": 500000}',
            released: false,
            released_ts: null,
            season: 'Season 1',
            hidden: false,
            price: 299,
            currency: 'usd',
            has_access: false,
            fundraise_progress: 215000,
        },
        {
            id: 4,
            series_id: 7,
            title: 'Stress Fracture',
            description:
                'The walls are closing in — literally and figuratively. Elena discovers structural plans that were never part of her original design.',
            created_at: '2025-11-22T00:00:00Z',
            release_type: ReleaseType.UNRELEASED,
            release_kwargs: '{}',
            released: false,
            released_ts: null,
            season: 'Season 1',
            hidden: false,
            price: 299,
            currency: 'usd',
            has_access: false,
        },
    ],
};

export const MOCK_EPISODES_BY_ID: Record<string, Episode> = Object.fromEntries(
    Object.values(MOCK_EPISODES)
        .flat()
        .map((ep) => [String(ep.id), ep])
);
