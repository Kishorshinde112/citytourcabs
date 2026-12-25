import { BUILT_IN_PAGES } from '@/data/pageText';
import { lexicalToHtml } from '@/lib/lexical';

/**
 * Decides what a page with its own design shows: the admin's text when the page holds only text
 * sections, the built-in text when it holds none, or null when the page was built from other
 * sections and should be rendered block by block.
 */
export function resolvePageText(slug: string, page: any): { html: string; edited: boolean } | null {
  const layout: any[] = Array.isArray(page?.layout) ? page.layout : [];
  if (layout.some((block) => block?.blockType !== 'richText')) return null;

  const html = layout.map((block) => lexicalToHtml(block.content)).join('\n');
  const hasText = html.replace(/<[^>]+>/g, '').trim().length > 0;
  return hasText ? { html, edited: true } : { html: BUILT_IN_PAGES[slug]?.html || '', edited: false };
}
