'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Hero from '@/blocks/HeroBlock';
import TourPackages from '@/modules/tours/components/TourGrid';
import FleetSection from '@/modules/fleet/components/FleetGrid';
import WhyChooseUs from '@/blocks/WhyChooseUsBlock';
import Testimonials from '@/blocks/ReviewsBlock';
import BookingContactForm from '@/modules/bookings/components/BookingContactForm';
import { useBooking } from '@/components/booking/BookingContext';

export default function HomeClient({
  hasCmsBlocks = false,
  initialTours = null,
  initialFleet = null,
  initialTestimonials = null,
}: {
  hasCmsBlocks?: boolean;
  initialTours?: any[] | null;
  initialFleet?: any[] | null;
  initialTestimonials?: any[] | null;
}) {
  const { openBooking } = useBooking();
  const router = useRouter();

  // Old links such as /?tour=lonavala-trip now open that tour's own page.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tour = params.get('tour');
    if (!tour || !/^[a-z0-9-]+$/.test(tour)) return;

    // Keep gclid, utm_* and the like, so Google's tags can still credit the ad click.
    params.delete('tour');
    const query = params.toString();
    router.replace(`/tours/${tour}${query ? `?${query}` : ''}`);
  }, [router]);

  const initialDestinations = Array.isArray(initialTours)
    ? initialTours.map((t: any) => t.title).filter(Boolean)
    : null;

  return (
    <>
      {!hasCmsBlocks && (
        <>
          <Hero isFallbackStatic />

          <TourPackages
            showMumbaiOnly={false}
            onOpenBookModal={(data: any) => openBooking(data)}
            initialTours={initialTours}
          />

          <WhyChooseUs isFallbackStatic />

          <FleetSection
            onOpenBookModal={(data: any) => openBooking(data)}
            initialFleet={initialFleet}
          />

          <Testimonials initialReviews={initialTestimonials} />

          <BookingContactForm initialDestinations={initialDestinations} />
        </>
      )}
    </>
  );
}
