import type { Metadata } from 'next';
import AboutClient, { type AboutPageContent } from './AboutClient';
import RenderBlocks from '@/blocks/RenderBlocks';
import { getPageBySlug } from '@/lib/cmsPages';
import { createMetadata } from '@/modules/seo/metadata';
import { resolvePageText } from '@/lib/pageText';
import {
  ABOUT_HERO,
  ABOUT_SECTION_KEYS,
  readAboutSection,
  usesAboutDesign,
  welcomeBlocks,
} from '@/data/aboutSections';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('about');
  const seo = (page as any)?.seo;

  const hero = (page?.layout as any[] | undefined)?.find((block) => block.blockType === 'hero');

  return createMetadata({
    title: seo?.title || 'About Us',
    description:
      seo?.description ||
      'City Tour Cabs is your trusted local taxi and sightseeing tour partner in Mumbai. Fast doorstep pickup, certified drivers, and sanitized cabs.',
    canonical: seo?.canonical || '/about',
    image: hero?.image?.url || ABOUT_HERO.image,
  });
}

export default async function AboutPage() {
  const page = await getPageBySlug('about');

  const layout = page?.layout as any[] | undefined;

  if (!usesAboutDesign(layout)) {
    return <RenderBlocks blocks={layout} />;
  }

  const hero = layout?.find((block) => block.blockType === 'hero');
  const sections = Object.fromEntries(
    ABOUT_SECTION_KEYS.map((key) => [key, readAboutSection(key, layout)])
  ) as AboutPageContent['sections'];

  return (
    <AboutClient
      hero={{
        title: hero?.title || ABOUT_HERO.title,
        subtitle: hero ? hero.subtitle || '' : ABOUT_HERO.subtitle,
        image: hero?.image?.url || ABOUT_HERO.image,
      }}
      introHtml={resolvePageText('about', { layout: welcomeBlocks(layout) })?.html || ''}
      sections={sections}
    />
  );
}
