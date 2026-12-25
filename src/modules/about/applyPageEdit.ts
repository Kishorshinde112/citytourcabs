import {
  ABOUT_HERO,
  ABOUT_SECTIONS,
  readAboutSection,
  sectionToRichText,
  type AboutSectionKey,
  type AboutSectionValue,
} from '@/data/aboutSections';
import type { RowMove } from '@/lib/editable';

const newBlock = (blockType: string, values: object) => ({
  blockType,
  _tempId: `blk-new-${blockType}-${Date.now()}`,
  ...values,
});

/** Changes the banner; a page without a saved one starts from the standard banner. */
export function setHero(layout: any[], values: object): any[] {
  return layout.some((b) => b.blockType === 'hero')
    ? layout.map((b) => (b.blockType === 'hero' ? { ...b, ...values } : b))
    : [newBlock('hero', { title: ABOUT_HERO.title, subtitle: ABOUT_HERO.subtitle, ...values }), ...layout];
}

export function setSection(layout: any[], key: AboutSectionKey, value: AboutSectionValue): any[] {
  const content = sectionToRichText(key, value);
  return layout.some((b) => b.blockName === key)
    ? layout.map((b) => (b.blockName === key ? { ...b, content } : b))
    : [...layout, newBlock('richText', { blockName: key, content })];
}

const cardListKey = (list: string): AboutSectionKey | null => {
  const key = list.replace(/^card-/, '');
  return list.startsWith('card-') && key in ABOUT_SECTIONS ? (key as AboutSectionKey) : null;
};

/** Puts a text typed on the About page into the page's saved sections. */
export function applyAboutText(doc: any, field: string, value: string): any {
  const [kind, key, part] = field.split('.');
  const { layout } = doc;

  if (kind === 'hero') return { ...doc, layout: setHero(layout, { [key]: value }) };
  if (kind === 'about' && key in ABOUT_SECTIONS) {
    const section = readAboutSection(key as AboutSectionKey, layout);
    const fields = { ...section.fields, [part]: value };
    return { ...doc, layout: setSection(layout, key as AboutSectionKey, { ...section, fields }) };
  }
  const cardKey = cardListKey(kind);
  if (cardKey) {
    const section = readAboutSection(cardKey, layout);
    const cards = section.cards.map((card, i) => (i === Number(key) ? { ...card, [part]: value } : card));
    return { ...doc, layout: setSection(layout, cardKey, { ...section, cards }) };
  }
  return doc;
}

export function applyAboutRow(doc: any, list: string, index: number, move: RowMove): { doc: any; focus?: string } {
  const key = cardListKey(list);
  if (!key) return { doc };
  const section = readAboutSection(key, doc.layout);
  const cards = [...section.cards];
  let focus: string | undefined;
  if (move === 'add') {
    cards.push({ title: '', text: '' });
    focus = `${list}.${cards.length - 1}.title`;
  } else {
    const [card] = cards.splice(index, 1);
    if (card && move !== 'remove') cards.splice(Math.max(0, move === 'up' ? index - 1 : index + 1), 0, card);
  }
  return { doc: { ...doc, layout: setSection(doc.layout, key, { ...section, cards }) }, focus };
}

/** Drops cards that were added but left completely empty. */
export function withoutEmptyCards(layout: any[]): any[] {
  return layout.reduce((next, block) => {
    const key = block.blockName as AboutSectionKey;
    if (!(key in ABOUT_SECTIONS)) return next;
    const section = readAboutSection(key, next);
    const cards = section.cards.filter((card) => card.title.trim() || card.text.trim());
    return cards.length === section.cards.length ? next : setSection(next, key, { ...section, cards });
  }, layout);
}
