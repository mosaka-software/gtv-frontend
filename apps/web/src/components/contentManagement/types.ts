import type { Episode } from '@guillotine/shared';

/** Episode extended with rank — the API returns it but the shared type omits it */
export type ManagedEpisode = Episode & { rank?: number | null };

export type TabId = 'overview' | 'episodes' | 'appearance';

// --- Widget system ---

export type WidgetType = 'hero' | 'contribute' | 'episodes' | 'events' | 'merch' | 'similar';

export interface WidgetMeta {
  label: string;
  description: string;
  required: boolean;
}

export const WIDGET_REGISTRY: Record<WidgetType, WidgetMeta> = {
  hero:       { label: 'Hero',       description: 'Cover image with trailer preview',    required: true  },
  contribute: { label: 'Contribute', description: 'Call-to-action to support the show',  required: false },
  episodes:   { label: 'Episodes',   description: 'Episode list with play/buy actions',  required: false },
  events:     { label: 'Events',     description: 'In-person and online events',          required: false },
  merch:      { label: 'Merch',      description: 'Merchandise storefront',               required: false },
  similar:    { label: 'Similar',    description: 'Related series suggestions',           required: false },
};

export const TOGGLEABLE_WIDGETS: WidgetType[] = [
  'contribute', 'episodes', 'events', 'merch', 'similar',
];

export const COMING_SOON_WIDGETS = new Set<WidgetType>(['events', 'merch', 'similar']);

// --- Page config (persisted to backend series_display.page_config) ---

/** A widget placed on the layout grid */
export interface WidgetInstance {
  type: WidgetType;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PageConfig {
  widgets: WidgetInstance[];
}

// --- Template system ---

export type SeriesTemplate = 'series' | 'film' | 'podcast' | 'custom';

const TEMPLATE_LAYOUTS: Record<SeriesTemplate, WidgetInstance[]> = {
  series: [
    { type: 'hero',       x: 0, y: 0,  w: 6, h: 9  },
    { type: 'contribute', x: 0, y: 9,  w: 6, h: 3  },
    { type: 'episodes',   x: 6, y: 0,  w: 6, h: 12 },
    { type: 'events',     x: 0, y: 12, w: 3, h: 6  },
    { type: 'similar',    x: 6, y: 12, w: 6, h: 6  },
  ],
  film: [
    { type: 'hero',     x: 0, y: 0,  w: 12, h: 8 },
    { type: 'episodes', x: 0, y: 8,  w: 6,  h: 8 },
    { type: 'merch',    x: 6, y: 8,  w: 6,  h: 8 },
    { type: 'similar',  x: 0, y: 16, w: 12, h: 6 },
  ],
  podcast: [
    { type: 'hero',       x: 0, y: 0,  w: 6,  h: 9  },
    { type: 'contribute', x: 0, y: 9,  w: 6,  h: 3  },
    { type: 'episodes',   x: 6, y: 0,  w: 6,  h: 12 },
    { type: 'similar',    x: 0, y: 12, w: 12, h: 6  },
  ],
  custom: [
    { type: 'hero', x: 0, y: 0, w: 12, h: 8 },
  ],
};

export function getDefaultPageConfig(template: SeriesTemplate = 'series'): PageConfig {
  return { widgets: [...TEMPLATE_LAYOUTS[template]] };
}

/** Parse raw page_config JSON from the backend */
export function parsePageConfig(
  raw: Record<string, unknown> | null,
  template: SeriesTemplate = 'series',
): PageConfig {
  if (!raw || !Array.isArray(raw.widgets) || raw.widgets.length === 0) {
    return getDefaultPageConfig(template);
  }

  const widgets: WidgetInstance[] = [];
  for (const w of raw.widgets as Record<string, unknown>[]) {
    if (typeof w.type !== 'string' || !(w.type in WIDGET_REGISTRY)) continue;
    // Only accept new {x,y,w,h} format
    if (
      typeof w.x === 'number' &&
      typeof w.y === 'number' &&
      typeof w.w === 'number' &&
      typeof w.h === 'number'
    ) {
      widgets.push({ type: w.type as WidgetType, x: w.x, y: w.y, w: w.w, h: w.h });
    }
  }

  return widgets.length > 0 ? { widgets } : getDefaultPageConfig(template);
}
