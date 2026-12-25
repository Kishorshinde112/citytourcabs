import type { TourText } from './pageText';
import type { RateCellKey } from './rateColumns';

export type RateTableRow = { vehicle: string } & Partial<Record<RateCellKey, string | null>>;

export interface AttractionSpot {
  name: string;
  desc?: string;
  emoji?: string;
}

export interface TourPackage {
  id: string;
  slug?: string;
  title: string;
  category?: string;
  duration?: string;
  tagline?: string;
  shortDescription?: string;
  badge?: string;
  banner?: string;
  heroImage?: string;
  startingPrice?: string;
  rating?: number;
  reviewsCount?: number;
  rateColumns?: { colName: string }[];
  rates?: RateTableRow[];
  tempoTraveller13Rate?: string;
  tempoTraveller17Rate?: string;
  attractions?: AttractionSpot[];
  rules?: string[];
  coverageDetails?: string;
  /** Page wording around the prices, places and rules. */
  text?: TourText;
  attractionTitle?: string;
  inclusions?: string[];
  exclusions?: string[];
  leftHtml?: string;
  rightHtml?: string;
  seo?: {
    title?: string;
    description?: string;
    canonical?: string;
  };
}
