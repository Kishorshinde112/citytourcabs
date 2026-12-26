import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTourBySlug } from '@/modules/tours/queries';
import { DEFAULT_RATE_COLUMNS, isExtraRate, MAX_RATE_COLUMNS, priceNumber, readRateCell } from '@/modules/tours/rateColumns';
import MumbaiDarshanClient from './MumbaiDarshanClient';
import TourContactSection from '@/modules/tours/components/TourContactSection';

export const dynamic = 'force-dynamic';

const DEFAULT_TITLE = 'Mumbai Darshan Tour Packages';
const DEFAULT_DESCRIPTION =
  'Book private Mumbai Darshan cab tour with City Tour Cabs. Visit Gateway of India, Marine Drive, Siddhivinayak, Bandra-Worli Sea Link & 20+ iconic spots with expert driver-cum-guides.';
const DEFAULT_CANONICAL = 'https://citytourcabs.in/tours/mumbai-darshan';
const DEFAULT_OG_IMAGE =
  'https://res.cloudinary.com/o0mbamog/image/upload/v1792352358/citytourcabs/assets/tours/mumbai-darshan.jpg';

export async function generateMetadata(): Promise<Metadata> {
  const tour = await getTourBySlug('mumbai-darshan');
  const rawTitle = tour?.seo?.title?.trim() || DEFAULT_TITLE;
  // Strip trailing branding so layout.tsx's template '%s | City Tour Cabs Mumbai' applies cleanly once.
  const title =
    rawTitle.replace(/\s*\|\s*City Tour Cabs(\s+Mumbai)?\s*$/i, '').trim() || DEFAULT_TITLE;
  const description = tour?.seo?.description?.trim() || DEFAULT_DESCRIPTION;

  const rawCanonical = tour?.seo?.canonical?.trim().replace(/\/+$/, '');
  const canonical =
    rawCanonical && rawCanonical.startsWith('https://citytourcabs.in/tours/')
      ? rawCanonical
      : DEFAULT_CANONICAL;

  const image = tour?.heroImage || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${title} | City Tour Cabs`,
      description,
      url: canonical,
      siteName: 'City Tour Cabs',
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: 'Mumbai Darshan Sightseeing Cab Tour',
        },
      ],
      locale: 'en_IN',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | City Tour Cabs`,
      description,
      images: [image],
    },
  };
}

export default async function MumbaiDarshanDedicatedPage() {
  const tour = await getTourBySlug('mumbai-darshan');
  if (!tour) notFound();

  // Prices shown to search engines come from the same rate table visitors see.
  const named = (tour.rateColumns || []).map((c) => c.colName).slice(0, MAX_RATE_COLUMNS);
  const columnNames = named.length > 0 ? named : DEFAULT_RATE_COLUMNS;
  const columnCount = columnNames.length;
  const rates = tour?.rates || [];
  const attractions = tour?.attractions || [];
  const prices = [
    ...rates.flatMap((row) =>
      columnNames.map((name, i) => {
        const cell = readRateCell(row, columnCount, i);
        return isExtraRate(name, cell) ? 0 : priceNumber(cell);
      })
    ),
    priceNumber(tour?.tempoTraveller13Rate),
    priceNumber(tour?.tempoTraveller17Rate),
  ].filter(Boolean);
  const inr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
  const lowPrice = prices.length ? Math.min(...prices) : 0;
  const highPrice = prices.length ? Math.max(...prices) : 0;
  const firstPackageIndex = Math.max(0, columnNames.findIndex((name) => !isExtraRate(name)));
  const firstPackage = columnNames[firstPackageIndex];
  const vehiclePrices = rates
    .map((row) => ({ vehicle: row.vehicle, price: priceNumber(readRateCell(row, columnCount, firstPackageIndex)) }))
    .filter((row) => row.price)
    .map((row) => `${row.vehicle} ${inr(row.price)}`)
    .join(', ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: 'Mumbai Darshan Full Day Sightseeing Tour',
    description:
      'Private guided sightseeing cab tour covering South Mumbai colonial monuments, North Mumbai temples, and Arabian sea beaches.',
    provider: {
      '@type': 'LocalBusiness',
      name: 'City Tour Cabs',
      telephone: '+91-7021001921',
      ...(lowPrice ? { priceRange: `${inr(lowPrice)} - ${inr(highPrice)}` } : {}),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mumbai',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
    },
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: attractions.length,
      itemListElement: attractions.map((spot, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: spot.name,
      })),
    },
    ...(lowPrice
      ? {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice: String(lowPrice),
            highPrice: String(highPrice),
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://citytourcabs.in',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Tours',
        item: 'https://citytourcabs.in/tours',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Mumbai Darshan',
        item: 'https://citytourcabs.in/tours/mumbai-darshan',
      },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      ...(vehiclePrices
        ? [
            {
              '@type': 'Question',
              name: 'What is the starting cab fare for Mumbai Darshan tour packages?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Private Mumbai Darshan cab fares for ${firstPackage}: ${vehiclePrices}.`,
              },
            },
          ]
        : []),
      {
        '@type': 'Question',
        name: 'Are toll and parking charges included in the Mumbai Darshan taxi fare?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, toll, parking fees, and attraction entry tickets are not included in the base car rental fare and are payable as incurred.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do drivers act as guides during the sightseeing tour?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, City Tour Cabs provides experienced local chauffeurs who act as friendly driver-guides, familiar with Mumbai landmarks, history, and optimal sightseeing routes.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is doorstep pickup and customizable timing provided?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, we offer doorstep pickup and drop from your hotel, residence, or airport across Mumbai with flexible departure timing.',
        },
      },
      {
        '@type': 'Question',
        name: 'How many sightseeing spots can be visited in a day?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Depending on traffic and duration, 8–10 spots are covered in the 8-hour package, 10–12 spots in the 10-hour package, and 14+ iconic spots in the 12-hour package.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <MumbaiDarshanClient
        cmsContent={
          tour
            ? {
                title: tour.title,
                subtitle: tour.tagline,
                text: tour.text,
                heroImage: tour.heroImage,
                description: tour.shortDescription,
                rules: tour.rules,
                coverageDetails: tour.coverageDetails,
                attractionTitle: tour.attractionTitle,
                attractions: tour.attractions,
                rateColumns: tour.rateColumns,
                rates: tour.rates,
                tempoTraveller13Rate: tour.tempoTraveller13Rate,
                tempoTraveller17Rate: tour.tempoTraveller17Rate,
              }
            : undefined
        }
      />
      <TourContactSection slug="mumbai-darshan" />
    </>
  );
}
