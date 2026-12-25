/**
 * Marks the texts of a page that can be typed over in the admin's page editor. The public
 * website never asks for the marks, so its HTML stays the same.
 *
 * Field names: "subtitle", "text.heading", "column.0", "rate.2.vehicle", "rate.2.1" (row, package),
 * "place.3.name", "rule.4", "about.mission.quote", "card-cars.1.title" and so on.
 */
interface FieldOptions {
  hint?: string;
  multiline?: boolean;
  /** The text may hold **highlights** and [links](/address), see InlineText. */
  marked?: boolean;
}

export function fieldProps(editable: boolean | undefined, field: string, { hint, multiline, marked }: FieldOptions = {}) {
  if (!editable) return {};
  return {
    'data-field': field,
    'data-hint': hint || 'Type here',
    ...(multiline ? { 'data-multiline': '' } : {}),
    ...(marked ? { 'data-marked': '' } : {}),
    suppressContentEditableWarning: true,
  };
}

/** Marks a row that can be moved or removed, such as "place.3". */
export const rowProps = (editable: boolean | undefined, row: string) => (editable ? { 'data-row': row } : {});

/** Marks a list that rows can be added to. */
export const listProps = (editable: boolean | undefined, list: string) => (editable ? { 'data-list': list } : {});

/** The same marks for pages built as HTML text. */
export function attributes(props: object): string {
  return Object.entries(props)
    .filter(([name]) => name.startsWith('data-'))
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');
}

export type RowMove = 'up' | 'down' | 'remove' | 'add';

/** What the admin has typed so far, whether or not it is saved. */
export interface PageDraft {
  slug: string;
  title: string;
  startingPrice?: string;
  layout: any[];
}

/** Messages between the editor and the page it shows in a frame. */
export type FromPage =
  | { type: 'ctc-ready' }
  | { type: 'ctc-text'; field: string; value: string }
  | { type: 'ctc-refresh' }
  | { type: 'ctc-rich'; id: string; content: any }
  | { type: 'ctc-row'; list: string; index: number; move: RowMove }
  | { type: 'ctc-photo' }
  | { type: 'ctc-packages' };

export interface ToPage {
  type: 'ctc-draft';
  draft: PageDraft;
  revision: number;
  focus?: string;
}
