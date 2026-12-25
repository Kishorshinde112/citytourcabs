/**
 * Mumbai Darshan's original CMS title is a long search phrase, so cards and menus show a short name
 * instead. Once an admin renames the tour, their title is used everywhere.
 */
const ORIGINAL_MUMBAI_TITLE = 'Mumbai Darshan Cab Booking – Private Sightseeing Tour';

export function tourDisplayName(slug: string | null | undefined, title: string): string {
  return slug === 'mumbai-darshan' && title.trim() === ORIGINAL_MUMBAI_TITLE ? 'Mumbai Darshan' : title;
}
