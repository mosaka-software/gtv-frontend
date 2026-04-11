import type { ComponentType } from 'react';
import type { WidgetType } from '@/components/contentManagement/types';
import { EpisodesWidget } from './EpisodesWidget';
import { ContributeWidget } from './ContributeWidget';
import { SimilarWidget } from './SimilarWidget';
import { EventsWidget } from './EventsWidget';
import { MerchWidget } from './MerchWidget';

/** Map of widget types to their render components. Hero is excluded — it renders as the full-bleed SeriesHero above the grid. */
export const WIDGET_COMPONENTS: Partial<Record<WidgetType, ComponentType>> = {
  episodes: EpisodesWidget,
  contribute: ContributeWidget,
  similar: SimilarWidget,
  events: EventsWidget,
  merch: MerchWidget,
};
