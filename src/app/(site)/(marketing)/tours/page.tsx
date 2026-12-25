import type { Metadata } from 'next';
import ToursClient from './ToursClient';
import { createMetadata } from '@/modules/seo/metadata';
import { getInitialTourCards } from '@/modules/tours/queries';

export const revalidate = 300;

export const metadata: Metadata = createMetadata({
  title: 'Cab Tour Packages from Mumbai',
  description:
    'Private AC cab tours from Mumbai: Mumbai Darshan, Lonavala, Shirdi, Mahabaleshwar, Alibaug, Konkan and more. Clear rates and doorstep pickup.',
  canonical: '/tours',
  image:
    'https://res.cloudinary.com/o0mbamog/image/upload/v1792352358/citytourcabs/assets/tours/mumbai-darshan.jpg',
});

export default async function ToursListingPage() {
  const initialTours = await getInitialTourCards();
  return <ToursClient initialTours={initialTours} />;
}
