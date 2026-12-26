import React, { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@/payload.config';
import TourDetailClient from './TourDetailClient';
import TourContactSection from '@/modules/tours/components/TourContactSection';
import { TourSchema } from '@/modules/tours/schema';
import { resolveTourText, standardTourText } from '@/modules/tours/pageText';
import { resolveTourSeo } from '@/modules/tours/seoContent';
import { BreadcrumbSchema } from '@/modules/seo/jsonld';
import { TOUR_CONTENT } from '@/modules/tours/content';
import { buildTourPage } from '@/modules/tours/buildTourPage';

export const revalidate = 300;

type Args = {
  params: Promise<{
    slug: string;
  }>;
};

const getTourData = cache(async function getTourData(slug: string) {
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: 'tours',
      where: { slug: { equals: slug } },
      limit: 1,
    });

    // The CMS answered, so its content is shown exactly as saved, and a deleted tour is a 404.
    const doc = res.docs[0] as any;
    if (!doc) return null;
    const details = doc.layout?.find((b: any) => b.blockType === 'tourDetails') || {};
    const title = doc.title || details.tourName;
    return buildTourPage(
      details,
      { title, startingPrice: doc.startingPrice, seo: doc.seo },
      resolveTourText(slug, title, doc.layout)
    );
  } catch (err) {
    console.warn(`[CMS Tour Fetch] CMS unavailable for ${slug}; using the saved copy:`, err);
  }

  const saved = TOUR_CONTENT[slug];
  return saved ? buildTourPage(saved, saved, standardTourText(slug, saved.title)) : null;
});

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params;
  const data = await getTourData(slug);

  if (!data) {
    return {
      title: 'Tour Details',
    };
  }

  const seo = resolveTourSeo(slug, {
    title: data.seo?.title,
    description: data.seo?.description,
    startingPrice: data.startingPrice,
  });

  const rawTitle = seo.title || data.title;
  // Strip trailing branding suffixes (e.g. '| City Tour Cabs Mumbai' or '| City Tour Cabs')
  // so layout.tsx's template '%s | City Tour Cabs Mumbai' appends it cleanly without duplication.
  const title = rawTitle
    .replace(/\s*\|\s*City Tour Cabs(\s+Mumbai)?\s*$/i, '')
    .trim();

  const description =
    seo.description ||
    data.subtitle ||
    `Book guided cab tour for ${data.title} with experienced drivers and sanitized cabs.`;
  const image = data.heroImage || 'https://res.cloudinary.com/o0mbamog/image/upload/v1792351861/citytourcabs/assets/2fb8d36e68b18567546da82e33c3bec544da2220-BkfUJrnl.png';

  // Normalize canonical URL: ensure it always resolves to self-referencing https://citytourcabs.in/tours/${slug}
  const defaultCanonical = `https://citytourcabs.in/tours/${slug}`;
  let canonical = defaultCanonical;
  if (data.seo?.canonical) {
    const rawCanonical = data.seo.canonical.trim().replace(/\/+$/, '');
    if (rawCanonical.startsWith('https://citytourcabs.in/tours/')) {
      canonical = rawCanonical;
    } else {
      canonical = defaultCanonical;
    }
  }

  const metaTitle: Metadata['title'] = title.length > 42 ? { absolute: title } : title;

  return {
    title: metaTitle,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'City Tour Cabs',
      locale: 'en_IN',
      images: [
        {
          url: image,
          alt: data.title,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default async function TourDetailPage({ params }: Args) {
  const { slug } = await params;
  const data = await getTourData(slug);

  if (!data) {
    notFound();
  }

  return (
    <>
      <TourSchema
        tour={{
          id: slug,
          slug,
          title: data.title,
          tagline: data.subtitle,
          heroImage: data.heroImage,
          startingPrice: data.startingPrice,
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://citytourcabs.in' },
          { name: 'Tours', url: '/tours' },
          { name: data.title, url: `/tours/${slug}` },
        ]}
      />
      <TourDetailClient
        slug={slug}
        data={data}
      />
      <TourContactSection slug={slug} />
    </>
  );
}
