/**
 * The CMS stores up to four prices per vehicle in fixed fields. Which fields a rate table uses
 * depends on how many package columns it has, so the editor and the public page share this map.
 */
export const MAX_RATE_COLUMNS = 4;

export const DEFAULT_RATE_COLUMNS = [
  '8 Hrs / 80 Kms',
  '10 Hrs / 100 Kms',
  '12 Hrs / 120 Kms',
  'Extra Kms / Extra Hrs',
];

export type RateCellKey = 'h8' | 'h10' | 'h12' | 'extra' | 'col1' | 'col2';

const PACKAGE_KEYS: RateCellKey[] = ['col1', 'col2', 'extra'];
const HOURLY_KEYS: RateCellKey[] = ['h8', 'h10', 'h12', 'extra'];

/** Older records may hold a value in the matching field of the other layout. */
const ALTERNATE: Record<string, RateCellKey> = {
  col1: 'h8',
  col2: 'h10',
  h8: 'col1',
  h10: 'col2',
};

export function rateCellKeys(columnCount: number): RateCellKey[] {
  return columnCount <= PACKAGE_KEYS.length ? PACKAGE_KEYS.slice(0, columnCount) : HOURLY_KEYS;
}

export function readRateCell(
  row: Partial<Record<RateCellKey, string | null>>,
  columnCount: number,
  index: number
): string {
  const key = rateCellKeys(columnCount)[index];
  if (!key) return '';
  const alternate = columnCount === 3 && key === 'extra' ? 'h12' : ALTERNATE[key];
  return row[key] || (alternate && row[alternate]) || '';
}

/** Rewrites a row so its visible cells sit in the right fields for the given column count. */
export function writeRateCells<T extends object>(row: T, values: string[]): T {
  const next: any = { ...row, h8: '', h10: '', h12: '', extra: '', col1: '', col2: '' };
  rateCellKeys(values.length).forEach((key, i) => {
    next[key] = values[i] || '';
  });
  return next;
}

/** True for extra-usage charges such as "₹13/km", which are not the price of a package. */
export function isExtraRate(columnName: string, value = ''): boolean {
  return /\bextra\b|\bper\s*(km|hr|hour)/i.test(columnName) || /(\/|\bper)\s*(kms?|hrs?|hours?)\b/i.test(value);
}

/** First number in a price such as "₹9,000" or "Rs.8500/-"; 0 when there is none. */
export function priceNumber(price?: string | null): number {
  return Number(String(price || '').match(/\d[\d,]*/)?.[0].replace(/,/g, '') || 0);
}
