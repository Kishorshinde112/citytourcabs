import tourContent from '@/data/tourContent.json';
import type { RateCellKey } from './rateColumns';

export interface TourContent {
  title: string;
  subtitle?: string;
  description?: string;
  startingPrice?: string;
  heroImage?: string;
  attractionTitle?: string;
  rateColumns: { colName: string }[];
  rates: ({ vehicle: string } & Partial<Record<RateCellKey, string>>)[];
  tempoTraveller13Rate?: string;
  tempoTraveller17Rate?: string;
  coverageDetails?: string;
  attractions: { emoji?: string; name: string; desc?: string }[];
  rules: { text: string }[];
}

/**
 * A copy of the tour details for two jobs only: filling a new database, and keeping tour pages up
 * when the CMS cannot be reached. The CMS is the source of truth; edit tours in the admin panel.
 */
export const TOUR_CONTENT = tourContent as Record<string, TourContent>;
