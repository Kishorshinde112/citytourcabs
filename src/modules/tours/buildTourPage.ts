import { attributes, fieldProps, listProps, rowProps } from '@/lib/editable';
import type { TourText } from './pageText';
import { DEFAULT_RATE_COLUMNS, MAX_RATE_COLUMNS, readRateCell } from './rateColumns';

function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateIntroHtml(details: any, guideMessage: string, editable?: boolean): string {
  if (!details) return '';
  const description = details.description || details.shortSummary || '';
  if (!guideMessage && !description && !editable) return '';
  const field = (name: string, hint?: string) => attributes(fieldProps(editable, name, { hint }));

  return `
    <div style="text-align: left;">
      ${guideMessage ? `<p style="font-size: 1.125rem; line-height: 1.75rem; color: #374151; margin-bottom: ${description ? '0.5rem' : '0'};"><strong><span${field('text.guideMessage')} style="color: #15803d;">${escapeHtml(guideMessage)}</span></strong></p>` : ''}
      ${description || editable ? `<p${field('description', 'Description of the tour')} style="font-size: 1.125rem; line-height: 1.75rem; color: #374151; margin-bottom: 0;">${escapeHtml(description)}</p>` : ''}
    </div>
  `;
}

function generateBodyHtml(details: any, rulesHeading: string, editable?: boolean): string {
  if (!details) return '';
  const hasAttractions = Array.isArray(details.attractions) && details.attractions.length > 0;
  const hasRules = Array.isArray(details.rules) && details.rules.length > 0;
  if (!hasAttractions && !hasRules && !editable) return '';
  const field = (name: string, hint?: string) => attributes(fieldProps(editable, name, { hint }));

  const parts: string[] = [
    `<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 1.5rem 0;" />`,
  ];

  if (hasRules || editable) {
    const rulesList = (details.rules || [])
      .map((r: any, idx: number) => {
        const text = typeof r === 'string' ? r : r.text || '';
        if (!text && !editable) return '';
        return `
          <li${attributes(rowProps(editable, `rule.${idx}`))} style="display: flex; align-items: flex-start; gap: 0.75rem; margin-bottom: 0.5rem; color: #374151;">
            <span style="color: #c2410c; flex-shrink: 0; margin-top: 0.15rem; font-weight: bold;">✓</span>
            <span${field(`rule.${idx}`, 'Write the rule')}>${escapeHtml(text)}</span>
          </li>
        `;
      })
      .filter(Boolean)
      .join('\n');

    parts.push(`
      <div style="margin-bottom: 2rem;">
        <h2${field('text.rulesHeading')} style="margin-bottom: 1rem; font-size: 20px; font-weight: bold; color: #1e293b;">${escapeHtml(rulesHeading)}</h2>
        <ul${attributes(listProps(editable, 'rule'))} style="list-style: none; padding: 0; margin: 0;">
          ${rulesList}
        </ul>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 1.5rem 0;" />
      </div>
    `);
  }

  if (hasAttractions || editable) {
    const attractionTitle = details.attractionTitle || 'Tour Highlights points to visit';
    const attractionsList = (details.attractions || [])
      .map((att: any, idx: number) => {
        const emoji = att.emoji ? `${escapeHtml(att.emoji)} ` : '';
        const name = att.name || '';
        const nameHtml = editable
          ? `<span${field(`place.${idx}.emoji`, '📍')}>${escapeHtml(att.emoji || '')}</span> <span${field(`place.${idx}.name`, 'Place name')}>${escapeHtml(name)}</span>`
          : `${emoji}${escapeHtml(name)}`;
        const descHtml = att.desc || editable
          ? `<div${field(`place.${idx}.desc`, 'Short description')} class="tour-attraction-desc">${escapeHtml(att.desc)}</div>`
          : '';
        return `
          <li${attributes(rowProps(editable, `place.${idx}`))} class="tour-attraction-item">
            <span class="tour-attraction-badge">${idx + 1}</span>
            <div class="tour-attraction-body">
              <div class="tour-attraction-name">${nameHtml}</div>
              ${descHtml}
            </div>
          </li>
        `;
      })
      .join('\n');

    parts.push(`
      <div style="margin-bottom: 2rem;">
        <h2${field('attractionTitle')} style="margin-bottom: 1.25rem; font-size: 24px; font-weight: 700; font-family: var(--font-reddit), sans-serif; color: #0f172a;">${escapeHtml(attractionTitle)}</h2>
        <div class="tour-attractions-card">
          <ol${attributes(listProps(editable, 'place'))} class="tour-attractions-list">
            ${attractionsList}
          </ol>
        </div>
      </div>
    `);
  }

  return parts.join('\n');
}

function generateRightHtml(details: any, text: TourText, editable?: boolean): string {
  const field = (name: string, hint?: string, multiline?: boolean) =>
    attributes(fieldProps(editable, name, { hint, multiline }));
  const hasRates = Array.isArray(details.rates) && details.rates.length > 0;

  const parts: string[] = [];
  if (hasRates || editable) {
    const named = (Array.isArray(details.rateColumns) ? details.rateColumns : [])
      .map((c: any) => c.colName || '')
      .slice(0, MAX_RATE_COLUMNS);
    const cols: string[] = named.length > 0 ? named : DEFAULT_RATE_COLUMNS;

    const thead = `
      <thead>
        <tr style="background: rgb(243, 244, 246);">
          <th>Vehicle</th>${cols.map((c, i) => `<th${field(`column.${i}`, 'Package')}>${escapeHtml(c)}</th>`).join('')}
        </tr>
      </thead>
    `;

    const tbodyRows = (details.rates || []).map((r: any, row: number) => {
      const cells = [
        `<td><strong${field(`rate.${row}.vehicle`, 'Vehicle')}>${escapeHtml(r.vehicle || '')}</strong></td>`,
        ...cols.map(
          (_, i) => `<td${field(`rate.${row}.${i}`, '-', true)}>${escapeHtml(readRateCell(r, cols.length, i) || '-').replace(/\n/g, '<br/>')}</td>`
        ),
      ];

      return `<tr${attributes(rowProps(editable, `rate.${row}`))}>${cells.join('')}</tr>`;
    });

    if (details.tempoTraveller13Rate || editable) {
      tbodyRows.push(`
        <tr>
          <td><strong>13 Seater<br/>A/C Traveller</strong></td>
          <td colspan="${cols.length}">
            <p${field('text.travellerNote')}>${escapeHtml(text.travellerNote)}</p>
            <p><strong${field('tempoTraveller13Rate', 'No price: hidden')}>${escapeHtml(details.tempoTraveller13Rate || '')}</strong></p>
          </td>
        </tr>
      `);
    }

    if (details.tempoTraveller17Rate || editable) {
      tbodyRows.push(`
        <tr>
          <td><strong>17 Seater<br/>A/C Traveller</strong></td>
          <td colspan="${cols.length}">
            <p${field('text.travellerNote')}>${escapeHtml(text.travellerNote)}</p>
            <p><strong${field('tempoTraveller17Rate', 'No price: hidden')}>${escapeHtml(details.tempoTraveller17Rate || '')}</strong></p>
          </td>
        </tr>
      `);
    }

    parts.push(`
      <table style="width: 100%; border-collapse: collapse; text-align: center;">
        ${thead}
        <tbody${attributes(listProps(editable, 'rate'))}>
          ${tbodyRows.join('\n')}
        </tbody>
      </table>
    `);
  }

  if (details.coverageDetails || editable) {
    const coverageFormatted = escapeHtml(details.coverageDetails || '').replace(/\n/g, '<br/>');
    parts.push(`
      <div style="margin-top: 1.5rem; font-size: 0.875rem; color: #374151; line-height: 1.6;">
        <p><strong${field('text.coverageHeading')}>${escapeHtml(text.coverageHeading)}</strong><br/>${
          editable ? `<span${field('coverageDetails', 'What each package covers', true)}>${coverageFormatted}</span>` : coverageFormatted
        }</p>
      </div>
    `);
  }

  return parts.join('\n');
}

const DEFAULT_HERO_IMAGE =
  'https://res.cloudinary.com/o0mbamog/image/upload/v1792351872/citytourcabs/assets/about-banner.jpg';

/** Turns a tour's saved details into what its page shows; also used for the admin preview. */
export function buildTourPage(
  details: any,
  page: { title: string; startingPrice?: string | null; seo?: any },
  text: TourText,
  editable?: boolean
) {
  return {
    editable,
    title: page.title,
    subtitle: details.subtitle || '',
    heroImage: details.heroImage || DEFAULT_HERO_IMAGE,
    introHtml: generateIntroHtml(details, text.guideMessage, editable),
    bodyHtml: generateBodyHtml(details, text.rulesHeading, editable),
    rightHtml: generateRightHtml(details, text, editable),
    text,
    seo: page.seo || null,
    startingPrice: page.startingPrice || undefined,
  };
}
