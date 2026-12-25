import { element, paragraph, readText, textNode } from '@/lib/formRichText';

/**
 * The About page's sections: what admins can edit, and the text shown until they do.
 *
 * Each edited section is saved as an ordinary text block whose block name is the section key, so no
 * extra database fields are needed. Fields become paragraphs in the order listed here and cards
 * become a list, which means the order of existing fields must not change.
 */
export interface AboutCard {
  title: string;
  text: string;
}

export interface AboutSectionValue {
  fields: Record<string, string>;
  cards: AboutCard[];
}

export interface AboutSection {
  label: string;
  fields: { name: string; label: string; multiline?: boolean }[];
  hasCards?: boolean;
  builtIn: AboutSectionValue;
}

export const MAX_ABOUT_CARDS = 8;

export const ABOUT_SECTIONS = {
  mission: {
    label: 'Our Mission',
    fields: [
      { name: 'badge', label: 'Badge' },
      { name: 'quote', label: 'Mission statement' },
      { name: 'text', label: 'Text below', multiline: true },
    ],
    builtIn: {
      fields: {
        badge: 'Our Mission',
        quote: 'To keep Mumbai moving safely and smoothly',
        text: "Whether you're heading to work, the airport, or exploring the city, we're always just a call or WhatsApp message away.",
      },
      cards: [],
    },
  },
  cars: {
    label: 'Wide Range of Cars',
    fields: [
      { name: 'heading', label: 'Heading' },
      { name: 'intro', label: 'Introduction', multiline: true },
      { name: 'note', label: 'Highlighted note', multiline: true },
    ],
    hasCards: true,
    builtIn: {
      fields: {
        heading: 'Wide Range of Cars',
        intro:
          'Choose from our wide range of cars to match your travel needs — from budget-friendly rides to premium options for extra comfort.',
        note: 'Every vehicle is [clean, well-maintained](/#gallery), and driven by courteous drivers committed to your safety and satisfaction.',
      },
      cards: [
        { title: 'Budget-Friendly', text: 'Economy rides for everyday travel' },
        { title: 'Sedan', text: 'Comfortable rides for families' },
        { title: 'SUV', text: 'Spacious for groups and luggage' },
        { title: 'Premium', text: 'Luxury travel experience' },
      ],
    },
  },
  difference: {
    label: 'What Sets Us Apart?',
    fields: [
      { name: 'heading', label: 'Heading' },
      { name: 'intro', label: 'Introduction', multiline: true },
      { name: 'note', label: 'Highlighted note', multiline: true },
    ],
    hasCards: true,
    builtIn: {
      fields: {
        heading: 'What Sets Us Apart?',
        intro: 'We believe in **personal connection** over app confusion.',
        note: 'With easy booking through our website, call, or WhatsApp, you can schedule your ride in seconds\n**— no downloads, no waiting.**',
      },
      cards: [
        { title: 'Easy Booking', text: 'Book via website, call, or WhatsApp - No app required' },
        { title: 'Fast Doorstep Pickup', text: 'Quick and reliable pickup from your location' },
        { title: 'Safety First', text: 'Clean, well-maintained vehicles with courteous drivers' },
        { title: 'Wide Range', text: 'From budget to premium – match your travel needs' },
      ],
    },
  },
  closing: {
    label: 'Choose CityTourCabs (bottom banner)',
    fields: [
      { name: 'heading', label: 'Heading' },
      { name: 'tagline', label: 'Tagline' },
      { name: 'text', label: 'Text above the buttons', multiline: true },
    ],
    builtIn: {
      fields: {
        heading: 'Choose CityTourCabs',
        tagline: 'Fast. Safe. Affordable. Always at your doorstep.',
        text: 'So next time you need a reliable ride in Mumbai',
      },
      cards: [],
    },
  },
} satisfies Record<string, AboutSection>;

export type AboutSectionKey = keyof typeof ABOUT_SECTIONS;

export const ABOUT_SECTION_KEYS = Object.keys(ABOUT_SECTIONS) as AboutSectionKey[];

export const ABOUT_HERO = {
  title: 'About Us',
  subtitle: 'Your trusted local cab partner in Mumbai',
  image:
    'https://res.cloudinary.com/o0mbamog/image/upload/v1792351872/citytourcabs/assets/about-banner.jpg',
};

/** Saves a section's form values as rich text. */
export function sectionToRichText(key: AboutSectionKey, value: AboutSectionValue) {
  const section: AboutSection = ABOUT_SECTIONS[key];
  const children: any[] = section.fields.map(({ name }) =>
    paragraph(value.fields[name] || '')
  );
  if (section.hasCards && value.cards.length > 0) {
    const items = value.cards.map((card, i) =>
      element(
        'listitem',
        [...(card.title ? [textNode(card.title, true)] : []), { type: 'linebreak', version: 1 }, ...(card.text ? [textNode(card.text)] : [])],
        { value: i + 1 }
      )
    );
    children.push(element('list', items, { listType: 'bullet', start: 1, tag: 'ul' }));
  }
  return { root: element('root', children) };
}

/** Reads a saved section back into form values; anything not saved yet uses the built-in text. */
export function readAboutSection(key: AboutSectionKey, layout: any[] | null | undefined): AboutSectionValue {
  const section: AboutSection = ABOUT_SECTIONS[key];
  const nodes = layout?.find((b) => b?.blockType === 'richText' && b.blockName === key)?.content?.root?.children;
  if (!Array.isArray(nodes)) return section.builtIn;

  const paragraphs = nodes.filter((node: any) => node.type === 'paragraph');
  const items = nodes.find((node: any) => node.type === 'list')?.children || [];
  return {
    fields: Object.fromEntries(section.fields.map(({ name }, i) => [name, readText(paragraphs[i])])),
    cards: items.map((item: any) => {
      const [title, ...rest] = readText(item).split('\n');
      return { title, text: rest.join('\n') };
    }),
  };
}

const isSection = (block: any) => ABOUT_SECTION_KEYS.includes(block?.blockName);

/** False when the page was built from other sections, which are then shown one after another. */
export function usesAboutDesign(layout: any[] | null | undefined): boolean {
  return (layout || []).every((b) => b?.blockType === 'richText' || b?.blockType === 'hero');
}

/** The free-form text blocks, shown in the welcome area. */
export function welcomeBlocks(layout: any[] | null | undefined): any[] {
  return (layout || []).filter((b) => b?.blockType === 'richText' && !isSection(b));
}
