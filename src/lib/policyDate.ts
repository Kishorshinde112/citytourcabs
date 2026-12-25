import { BUILT_IN_PAGES } from '@/data/pageText';
import { lexicalToHtml } from '@/lib/lexical';
import { indiaDate } from '@/shared/lib/date';

/**
 * The privacy policy's "Last Updated" date. It is kept in the block name of the policy's text, so it
 * moves only when the wording changes and not on every save of the page.
 */
export const BUILT_IN_POLICY_DATE = '2025-10-26';
const PREFIX = 'text-updated:';

const textBlocks = (layout: any): any[] =>
  Array.isArray(layout) ? layout.filter((block) => block?.blockType === 'richText') : [];

/** Words and link addresses only, so spacing, formatting and stored key order do not count. */
function wording(html: string): string {
  return html
    .replace(/<a\b[^>]*\bhref="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#\w]+;/g, '')
    .replace(/[\s"'&]+/g, '');
}

const layoutWording = (layout: any): string =>
  wording(textBlocks(layout).map((block) => lexicalToHtml(block.content)).join(' '));

export function readPolicyDate(layout: any): string | null {
  const stamp = textBlocks(layout).find((block) => block.blockName?.startsWith(PREFIX));
  return stamp ? stamp.blockName.slice(PREFIX.length) : null;
}

/** Returns the layout to save, with the date the policy wording last changed. */
export function stampPolicyDate(layout: any[], original?: { layout?: any; updatedAt?: string } | null): any[] {
  const next = layoutWording(layout);
  if (!next) return layout;

  const saved = layoutWording(original?.layout);
  const changed = next !== (saved || wording(BUILT_IN_PAGES['privacy-policy'].html));
  const previousDate =
    readPolicyDate(original?.layout) ||
    (saved && original?.updatedAt ? indiaDate(0, new Date(original.updatedAt)) : BUILT_IN_POLICY_DATE);
  const blockName = PREFIX + (changed ? indiaDate() : previousDate);

  const first = layout.findIndex((block) => block?.blockType === 'richText');
  return layout.map((block, i) => (i === first ? { ...block, blockName } : block));
}
