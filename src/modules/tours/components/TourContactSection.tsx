import React from 'react';
import BookingContactForm from '@/modules/bookings/components/BookingContactForm';
import { getTourLinks } from '@/modules/tours/queries';

/** The home page's contact section at the end of a tour page, with that tour already chosen. */
export default async function TourContactSection({ slug }: { slug: string }) {
  const links = await getTourLinks();
  const current = links.find((link) => link.href === `/tours/${slug}`);

  return (
    <BookingContactForm
      key={slug}
      title="Book Your Cab or Contact Us"
      initialDestinations={links.map((link) => link.name).filter(Boolean)}
      defaultDestination={current?.name || ''}
    />
  );
}
