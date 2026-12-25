import { priceNumber } from './rateColumns';

/**
 * Search-facing copy for the outstation tour pages.
 *
 * It replaces only the original CMS text listed in ORIGINAL_CMS_SEO, which was too long or too
 * short to display well. Anything an admin writes is used as written.
 */
interface TourSeoContent {
  heading: string;
  title: string;
  /** `{price}` becomes the tour's starting price; " from {price}" is dropped when it has none. */
  description: string;
}

const ORIGINAL_CMS_SEO: Record<string, { title?: string; description: string }> = {
  'lonavala-trip': {
    description:
      "Book Mumbai to Lonavala taxi with City Tour Cabs. Doorstep pickup, transparent pricing, verified drivers.",
  },
  'alibaug-sightseeing': {
    description:
      "Book Mumbai to Alibaug cab for sightseeing, beach trips & sea fort exploration with City Tour Cabs.",
  },
  'mahabaleshwar-sightseeing': {
    description:
      "Book Mumbai to Mahabaleshwar cabs. Strawberry farms, viewpoints, Pratapgad Fort with City Tour Cabs.",
  },
  'matheran-sightseeing': {
    description:
      "Mumbai to Matheran (Dasturi Naka) taxi with City Tour Cabs. Safe reliable outstation chauffeurs.",
  },
  'shirdi-tour': {
    description:
      "Reliable Mumbai to Shirdi Sai Baba darshan cab service with City Tour Cabs. Doorstep pickup, clean vehicles.",
  },
  ashtavinayak: {
    description:
      "Complete Ashtavinayak yatra from Mumbai by private AC cab with City Tour Cabs.",
  },
  '3-jyotirlinga-in-maharashtra': {
    title: "3 Jyotirlinga Tour from Mumbai | Trimbakeshwar Bhimashankar Grishneshwar",
    description:
      "Book 3 Jyotirlinga tour package from Mumbai. Private AC cab with City Tour Cabs.",
  },
  'igatpuri-tour': {
    description:
      "Book Mumbai to Igatpuri cab service. Experience Kasara Ghat, waterfalls and dams with City Tour Cabs.",
  },
  'konkan-darshan': {
    title: "Mumbai to Konkan Darshan Cab Package | Ganpatipule Tarkarli Malvan",
    description:
      "Explore pristine Konkan coast from Mumbai with private AC cabs from City Tour Cabs.",
  },
};

export const TOUR_SEO_CONTENT: Record<string, TourSeoContent> = {
  'lonavala-trip': {
    heading: 'Mumbai to Lonavala Cab Service',
    title: 'Mumbai to Lonavala Cab Service | 1 & 2 Day Trips',
    description:
      'Book a Mumbai to Lonavala cab from {price}. Same-day or 2-day private AC trips to Bhushi Dam, Tiger Point and Karla Caves with doorstep pickup.',
  },
  'alibaug-sightseeing': {
    heading: 'Mumbai to Alibaug Cab Service & Sightseeing',
    title: 'Mumbai to Alibaug Cab Service | Beach Tour Package',
    description:
      'Book a Mumbai to Alibaug cab from {price}. Same-day or 2-day private AC trips to Kolaba Fort, Nagaon and Kihim beaches with doorstep pickup.',
  },
  'matheran-sightseeing': {
    heading: 'Mumbai to Matheran Cab Service',
    title: 'Mumbai to Matheran Cab Service | Taxi Fares & Booking',
    description:
      'Book a Mumbai to Matheran cab from {price}. Same-day or 2-day private AC trips to Dasturi Naka, the vehicle entry point, with doorstep pickup.',
  },
  'shirdi-tour': {
    heading: 'Mumbai to Shirdi Cab Service',
    title: 'Mumbai to Shirdi Cab Service | Same Day & Overnight Taxi',
    description:
      'Book a Mumbai to Shirdi cab from {price}. Same-day or 2-day private AC trips for Sai Baba darshan, with doorstep pickup and flexible timing.',
  },
  'mahabaleshwar-sightseeing': {
    heading: 'Mumbai to Mahabaleshwar Cab Service & Sightseeing',
    title: 'Mumbai to Mahabaleshwar Cab Service | Weekend Taxi Package',
    description:
      'Book a Mumbai to Mahabaleshwar cab from {price}. 2 or 3-day private AC tours to Wilson Point, Venna Lake and Pratapgad with doorstep pickup.',
  },
  'igatpuri-tour': {
    heading: 'Mumbai to Igatpuri Cab Service & Sightseeing',
    title: 'Mumbai to Igatpuri Cab Service | Nature & Waterfall Taxi',
    description:
      'Book a Mumbai to Igatpuri cab from {price}. Same-day or 2-day private AC trips to Kasara Ghat, Bhavali Dam and Ashoka Waterfall, doorstep pickup.',
  },
  ashtavinayak: {
    heading: 'Ashtavinayak Darshan Cab from Mumbai',
    title: 'Ashtavinayak Darshan Cab from Mumbai | 8 Ganpati Tour',
    description:
      'Book an Ashtavinayak darshan cab from Mumbai from {price}. Visit all 8 Ganpati temples in 3 or 4 days by private AC cab with doorstep pickup.',
  },
  '3-jyotirlinga-in-maharashtra': {
    heading: '3 Jyotirlinga Tour from Mumbai by Cab',
    title: '3 Jyotirlinga Tour from Mumbai | Private Cab Package',
    description:
      'Book a 3 Jyotirlinga tour from Mumbai from {price}. Visit Trimbakeshwar, Bhimashankar and Grishneshwar by private AC cab with doorstep pickup.',
  },
  'konkan-darshan': {
    heading: 'Mumbai to Konkan Cab Service & Sightseeing',
    title: 'Mumbai to Konkan Cab Package | Ganpatipule & Ratnagiri',
    description:
      'Book a Mumbai to Konkan cab from {price}. 3 or 4-day private AC tours to Ganpatipule, Ratnagiri, Velas Beach and Jaigad Fort, doorstep pickup.',
  },
};

function formatPrice(price: string): string {
  const amount = priceNumber(price);
  return amount ? `₹${amount.toLocaleString('en-IN')}` : price;
}

export function resolveTourSeo(
  slug: string,
  cms: { title?: string | null; description?: string | null; startingPrice?: string | null }
) {
  const content = TOUR_SEO_CONTENT[slug];
  const original = ORIGINAL_CMS_SEO[slug];
  const cmsTitle = cms.title?.trim();
  const cmsDescription = cms.description?.trim();
  const price = formatPrice(cms.startingPrice || '');

  return {
    title: cmsTitle && cmsTitle !== original?.title ? cmsTitle : content?.title,
    description:
      cmsDescription && cmsDescription !== original?.description
        ? cmsDescription
        : content?.description.replace(price ? '{price}' : ' from {price}', price),
  };
}
