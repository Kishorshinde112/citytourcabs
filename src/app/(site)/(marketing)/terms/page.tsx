import type { Metadata } from 'next';
import React from 'react';
import RenderBlocks from '@/blocks/RenderBlocks';
import { BUILT_IN_PAGES } from '@/data/pageText';
import { getPageBySlug } from '@/lib/cmsPages';
import { resolvePageText } from '@/lib/pageText';
import { createMetadata } from '@/modules/seo/metadata';
import TermsView from './TermsView';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const seo = ((await getPageBySlug('terms')) as any)?.seo;

  return createMetadata({
    title: seo?.title || 'Terms & Cancellation Policy',
    description:
      seo?.description ||
      'Read City Tour Cabs booking policies, cancellation rules, night allowance details, and transparent tariff guidelines.',
    canonical: seo?.canonical || '/terms',
  });
}

export default async function TermsPage() {
  const page = await getPageBySlug('terms');
  const text = resolvePageText('terms', page);

  if (!text) {
    return <RenderBlocks blocks={page?.layout || []} />;
  }

  return <TermsView title={page?.title || BUILT_IN_PAGES.terms.title} html={text.html} />;
}
