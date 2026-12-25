import React from 'react';
import TourPackages from '@/modules/tours/components/TourGrid';

export default function ToursClient({ initialTours = null }: { initialTours?: any[] | null }) {
  return (
    <div className="pt-12">
      <TourPackages headingAs="h1" initialTours={initialTours} />
    </div>
  );
}
