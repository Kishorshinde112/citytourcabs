/**
 * Stores plain form values as rich text, one paragraph per value, so a form can be saved in an
 * ordinary text block without adding database fields.
 */
export const textNode = (text: string, bold = false) => ({
  type: 'text', text, format: bold ? 1 : 0, detail: 0, mode: 'normal', style: '', version: 1,
});

export const element = (type: string, children: any[], extra = {}) => ({
  type, children, direction: null, format: '', indent: 0, version: 1, ...extra,
});

export function textNodes(value: string): any[] {
  return value.split('\n').flatMap((line, i) => [
    ...(i > 0 ? [{ type: 'linebreak', version: 1 }] : []),
    ...(line ? [textNode(line)] : []),
  ]);
}

export const paragraph = (value: string) =>
  element('paragraph', textNodes(value), { textFormat: 0, textStyle: '' });

export function readText(node: any): string {
  if (node?.type === 'linebreak') return '\n';
  return node?.text || (node?.children || []).map(readText).join('');
}

/** The value of each paragraph, in order. */
export const readParagraphs = (content: any): string[] =>
  (content?.root?.children || []).filter((node: any) => node.type === 'paragraph').map(readText);
