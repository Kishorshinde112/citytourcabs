import type { RowMove } from '@/lib/editable';
import type { TourTextKey } from './pageText';
import { DEFAULT_RATE_COLUMNS, MAX_RATE_COLUMNS, readRateCell, writeRateCells } from './rateColumns';

type TourList = 'rate' | 'place' | 'rule';

const LIST_KEYS: Record<TourList, 'rates' | 'attractions' | 'rules'> = {
  rate: 'rates',
  place: 'attractions',
  rule: 'rules',
};

const PLAIN_FIELDS = [
  'subtitle', 'description', 'attractionTitle', 'coverageDetails', 'tempoTraveller13Rate', 'tempoTraveller17Rate',
];

const replaceAt = (rows: any[], index: number, change: (row: any) => any) =>
  rows.map((row, i) => (i === index ? change(row) : row));

const columnsOf = (doc: any): { colName: string }[] =>
  doc.rateColumns?.length
    ? doc.rateColumns.slice(0, MAX_RATE_COLUMNS)
    : DEFAULT_RATE_COLUMNS.map((colName) => ({ colName }));

/** Puts a text typed on the page into the tour form's values. Unknown fields change nothing. */
export function applyText(doc: any, field: string, value: string): any {
  if (PLAIN_FIELDS.includes(field)) return { ...doc, [field]: value };

  const [kind, key, part] = field.split('.');
  const index = Number(key);
  switch (kind) {
    case 'text':
      return { ...doc, pageText: { ...doc.pageText, [key as TourTextKey]: value } };
    case 'rule':
      return { ...doc, rules: replaceAt(doc.rules, index, (rule) => ({ ...rule, text: value })) };
    case 'place':
      return { ...doc, attractions: replaceAt(doc.attractions, index, (place) => ({ ...place, [part]: value })) };
    case 'column':
      return { ...doc, rateColumns: replaceAt(columnsOf(doc), index, (column) => ({ ...column, colName: value })) };
    case 'rate': {
      if (part === 'vehicle') return { ...doc, rates: replaceAt(doc.rates, index, (row) => ({ ...row, vehicle: value })) };
      const count = columnsOf(doc).length;
      return {
        ...doc,
        rates: replaceAt(doc.rates, index, (row) =>
          writeRateCells(
            row,
            Array.from({ length: count }, (_, i) => (i === Number(part) ? value : readRateCell(row, count, i)))
          )
        ),
      };
    }
    default:
      return doc;
  }
}

const NEW_ROWS: Record<TourList, () => any> = {
  rate: () => ({ id: `rate-${Date.now()}`, vehicle: '' }),
  place: () => ({ id: `att-${Date.now()}`, emoji: '📍', name: '', desc: '' }),
  rule: () => ({ id: `r-${Date.now()}`, text: '' }),
};

/** Adds, removes or moves a row; returns the field to type in next, if any. */
export function applyRow(doc: any, listName: string, index: number, move: RowMove): { doc: any; focus?: string } {
  const list = listName as TourList;
  const key = LIST_KEYS[list];
  if (!key) return { doc };
  const rows = [...doc[key]];
  if (move === 'add') {
    rows.push(NEW_ROWS[list]());
    const last = rows.length - 1;
    return { doc: { ...doc, [key]: rows }, focus: list === 'rule' ? `rule.${last}` : `${list}.${last}.${list === 'rate' ? 'vehicle' : 'name'}` };
  }
  const [row] = rows.splice(index, 1);
  if (!row) return { doc };
  if (move !== 'remove') rows.splice(Math.max(0, move === 'up' ? index - 1 : index + 1), 0, row);
  return { doc: { ...doc, [key]: rows } };
}
