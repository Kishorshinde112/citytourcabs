import type { Metadata } from 'next';
import PrivacyPolicyClient from './PrivacyPolicyClient';
import RenderBlocks from '@/blocks/RenderBlocks';
import { getPageBySlug } from '@/lib/cmsPages';
import { resolvePageText } from '@/lib/pageText';
import { BUILT_IN_POLICY_DATE, readPolicyDate } from '@/lib/policyDate';
import { createMetadata } from '@/modules/seo/metadata';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('privacy-policy');
  const seo = (page as any)?.seo;

  return createMetadata({
    title: seo?.title || 'Privacy Policy',
    description:
      seo?.description ||
      'Read the City Tour Cabs Privacy Policy to understand how we collect, use, and protect your personal information when booking our cabs and tour services.',
    canonical: seo?.canonical || '/privacy-policy',
  });
}

export default async function PrivacyPolicyPage() {
  const page = await getPageBySlug('privacy-policy');

  const text = resolvePageText('privacy-policy', page);

  if (!text) {
    return <RenderBlocks blocks={page?.layout || []} />;
  }

  const policyDate =
    (text.edited && (readPolicyDate(page?.layout) || page?.updatedAt)) || BUILT_IN_POLICY_DATE;
  const lastUpdated = new Date(policyDate).toLocaleDateString('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return <PrivacyPolicyClient html={text.html} lastUpdated={lastUpdated} />;
}
