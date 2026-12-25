import { DEFAULT_RATE_COLUMNS, MAX_RATE_COLUMNS, readRateCell } from './rateColumns';
import { getTourBySlug } from './queries';

/**
 * The Mumbai Darshan rate card as text, one line per vehicle. The chat and the summary for AI
 * assistants quote prices from here, so they always match what visitors see on the page.
 */
export async function cityRateLines(): Promise<string[]> {
  const tour = await getTourBySlug('mumbai-darshan');
  if (!tour) return [];

  const named = (tour.rateColumns || []).map((column) => column.colName).slice(0, MAX_RATE_COLUMNS);
  const columns = named.length > 0 ? named : DEFAULT_RATE_COLUMNS;
  const cars = (tour.rates || []).map((row) => {
    const prices = columns.flatMap((name, i) => {
      const price = readRateCell(row, columns.length, i).replace(/\s*[|\n]\s*/g, ', ');
      return price ? [`${name}: ${price}`] : [];
    });
    return `**${row.vehicle}**: ${prices.join(' | ')}`;
  });
  const travellers = [
    ['13 Seater A/C Traveller', tour.tempoTraveller13Rate],
    ['17 Seater A/C Traveller', tour.tempoTraveller17Rate],
  ].flatMap(([name, rate]) => (rate ? [`**${name}**: ${tour.text?.travellerNote || ''} ${rate}`] : []));

  return [...cars, ...travellers];
}
