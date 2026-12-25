import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import config from '@/payload.config';
import { CACHE_TAGS } from '@/cms/hooks/revalidate';

const fetchCachedPageBySlug = unstable_cache(
  async (slug: string) => {
    // Errors are left to the caller: anything returned here is cached, and a failure must not be.
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 2,
    });
    return result.docs[0] || null;
  },
  ['cms-page-by-slug'],
  { revalidate: 300, tags: [CACHE_TAGS.pages] }
);

type CmsPage = Awaited<ReturnType<typeof fetchCachedPageBySlug>>;

/** The last version of each page that loaded, for use while the CMS cannot be reached. */
const lastLoaded = new Map<string, CmsPage>();

/**
 * Read a CMS page by slug for server components, cached with tag-based revalidation.
 *
 * null means the CMS has no such page. When the CMS cannot be reached, the last loaded version is
 * used; without one this throws, so Next.js keeps serving the page it already has rather than
 * replacing an admin's text with the built-in copy. Builds without a database get null.
 */
export const getPageBySlug = cache(async (slug: string): Promise<CmsPage> => {
  try {
    const page = await fetchCachedPageBySlug(slug);
    if (page) lastLoaded.set(slug, page);
    else lastLoaded.delete(slug);
    return page;
  } catch (error) {
    console.warn(`[CMS] Unable to load page "${slug}":`, error instanceof Error ? error.message : error);
    const previous = lastLoaded.get(slug);
    if (previous) return previous;
    if (process.env.NEXT_PHASE === 'phase-production-build') return null;
    throw error;
  }
});
