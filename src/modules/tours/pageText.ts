import { element, paragraph, readParagraphs } from '@/lib/formRichText';
import { TOUR_CONTENT } from './content';
import { TOUR_SEO_CONTENT } from './seoContent';

/**
 * Wording around a tour's prices, places and rules. Admins may change it per tour; an empty value
 * shows the standard wording. It is saved in a text block named "page-text", one paragraph per field
 * in the order below, so existing fields must keep their order and new ones go last.
 */
export const TOUR_TEXT_FIELDS = [
  { name: 'heading', label: 'Main heading on the page' },
  { name: 'guideMessage', label: 'Green line above the description' },
  { name: 'rateHeading', label: 'Rate card heading' },
  { name: 'travellerNote', label: 'Text beside the Tempo Traveller rates' },
  { name: 'coverageHeading', label: 'Package coverage heading' },
  { name: 'rulesHeading', label: 'Rules heading' },
  { name: 'bookingHeading', label: 'Booking card heading' },
  { name: 'bookingText', label: 'Booking card text' },
] as const;

export type TourTextKey = (typeof TOUR_TEXT_FIELDS)[number]['name'];
export type TourText = Record<TourTextKey, string>;

const BLOCK_NAME = 'page-text';
const isTextBlock = (block: any) => block?.blockType === 'richText' && block.blockName === BLOCK_NAME;

/** The wording shown while a field is empty. */
export function standardTourText(slug: string, title: string): TourText {
  const isMumbai = slug === 'mumbai-darshan';
  // The longer search heading stands in for the original title only; a renamed tour shows its new name.
  const searchHeading = title === TOUR_CONTENT[slug]?.title ? TOUR_SEO_CONTENT[slug]?.heading : undefined;

  return {
    heading: searchHeading || title,
    guideMessage: 'Get drivers who act as a guide',
    rateHeading: 'Rate Card',
    travellerNote: isMumbai ? 'Full Day Mumbai Darshan ( 12 hrs 100 kms ) =' : 'Full Day Tour',
    coverageHeading: 'Package Coverage Details',
    rulesHeading: 'Rules To be Noted',
    bookingHeading: 'Quick Booking',
    bookingText: isMumbai
      ? 'Get instant driver & cab confirmation for your Mumbai Darshan'
      : `Get instant confirmation for your ${title}`,
  };
}

/** Only what an admin has written; other fields are empty. */
export function readTourText(layout: any[] | null | undefined): TourText {
  const values = readParagraphs(layout?.find(isTextBlock)?.content);
  return Object.fromEntries(TOUR_TEXT_FIELDS.map(({ name }, i) => [name, values[i] || ''])) as TourText;
}

export function resolveTourText(slug: string, title: string, layout: any[] | null | undefined): TourText {
  const text = standardTourText(slug, title);
  const written = readTourText(layout);
  for (const { name } of TOUR_TEXT_FIELDS) {
    if (written[name].trim()) text[name] = written[name].trim();
  }
  return text;
}

/** Returns the layout with the admin's wording saved, or without the block when nothing is written. */
export function writeTourText(layout: any[], text: TourText): any[] {
  const others = layout.filter((block) => !isTextBlock(block));
  if (!TOUR_TEXT_FIELDS.some(({ name }) => text[name]?.trim())) return others;

  const content = {
    root: element('root', TOUR_TEXT_FIELDS.map(({ name }) => paragraph((text[name] || '').trim()))),
  };
  return [...others, { ...layout.find(isTextBlock), blockType: 'richText', blockName: BLOCK_NAME, content }];
}
