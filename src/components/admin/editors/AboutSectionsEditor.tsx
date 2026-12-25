'use client'

import React from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import {
  ABOUT_HERO,
  ABOUT_SECTION_KEYS,
  ABOUT_SECTIONS,
  MAX_ABOUT_CARDS,
  readAboutSection,
  welcomeBlocks,
  type AboutCard,
  type AboutSection,
  type AboutSectionKey,
  type AboutSectionValue,
} from '@/data/aboutSections'
import { setHero, setSection } from '@/modules/about/applyPageEdit'
import { BUILT_IN_PAGES } from '@/data/pageText'
import { ImageUploader } from './ImageUploader'
import { PageTextEditor } from './PageTextEditor'

interface Props {
  layout: any[]
  onChange: (update: (layout: any[]) => any[]) => void
}

const newBlock = (blockType: string, values: object) => ({
  blockType,
  _tempId: `blk-new-${blockType}-${Date.now()}`,
  ...values,
})

const Field: React.FC<{
  label: string
  value: string
  multiline?: boolean
  onChange: (value: string) => void
}> = ({ label, value, multiline, onChange }) => (
  <label className="ctc-field">
    <span>{label}</span>
    {multiline ? (
      <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
    )}
  </label>
)

const Section: React.FC<{ title: string; edited: boolean; onReset?: () => void; children: React.ReactNode }> = ({
  title,
  edited,
  onReset,
  children,
}) => (
  <details className="ctc-section">
    <summary>
      <span>{title}</span>
      <small>{edited ? 'Edited' : 'Original text'}</small>
    </summary>
    <div className="ctc-section__body">
      {children}
      {edited && onReset && (
        <button
          type="button"
          className="ctc-link"
          onClick={() => confirm(`Put back the original "${title}" text?`) && onReset()}
        >
          Put back the original text
        </button>
      )}
    </div>
  </details>
)

/** Form for the About page, whose sections have a fixed design and order. */
export const AboutSectionsEditor: React.FC<Props> = ({ layout, onChange }) => {
  const hero = layout.find((b) => b.blockType === 'hero')
  const welcome = welcomeBlocks(layout)

  const changeHero = (values: object) => onChange((blocks) => setHero(blocks, values))
  const changeSection = (key: AboutSectionKey, value: AboutSectionValue) =>
    onChange((blocks) => setSection(blocks, key, value))

  const renderSection = (key: AboutSectionKey) => {
    const section: AboutSection = ABOUT_SECTIONS[key]
    const value = readAboutSection(key, layout)
    const setCards = (cards: AboutCard[]) => changeSection(key, { ...value, cards })
    const editCard = (index: number, change: Partial<AboutCard>) =>
      setCards(value.cards.map((card, i) => (i === index ? { ...card, ...change } : card)))
    const moveCard = (index: number, to: number) => {
      const cards = [...value.cards]
      cards.splice(to, 0, ...cards.splice(index, 1))
      setCards(cards)
    }

    return (
      <Section
        key={key}
        title={section.label}
        edited={layout.some((b) => b.blockName === key)}
        onReset={() => onChange((blocks) => blocks.filter((b) => b.blockName !== key))}
      >
        {section.fields.map(({ name, label, multiline }) => (
          <Field
            key={name}
            label={label}
            multiline={multiline}
            value={value.fields[name] || ''}
            onChange={(text) => changeSection(key, { ...value, fields: { ...value.fields, [name]: text } })}
          />
        ))}
        {section.hasCards && (
          <fieldset className="ctc-cards">
            <legend>Cards</legend>
            {value.cards.map((card, i) => (
              <div key={i} className="ctc-cards__row">
                <input
                  type="text"
                  aria-label={`Card ${i + 1} title`}
                  placeholder="Title"
                  value={card.title}
                  onChange={(e) => editCard(i, { title: e.target.value })}
                />
                <input
                  type="text"
                  aria-label={`Card ${i + 1} text`}
                  placeholder="Short text"
                  value={card.text}
                  onChange={(e) => editCard(i, { text: e.target.value })}
                />
                <span>
                  <button type="button" className="ctc-text__btn" aria-label={`Move card ${i + 1} up`} disabled={i === 0} onClick={() => moveCard(i, i - 1)}>
                    <ArrowUp size={15} />
                  </button>
                  <button type="button" className="ctc-text__btn" aria-label={`Move card ${i + 1} down`} disabled={i === value.cards.length - 1} onClick={() => moveCard(i, i + 1)}>
                    <ArrowDown size={15} />
                  </button>
                  <button type="button" className="ctc-text__btn" aria-label={`Remove card ${i + 1}`} onClick={() => setCards(value.cards.filter((_, c) => c !== i))}>
                    <Trash2 size={15} />
                  </button>
                </span>
              </div>
            ))}
            {value.cards.length < MAX_ABOUT_CARDS && (
              <button type="button" className="ctc-btn" onClick={() => setCards([...value.cards, { title: '', text: '' }])}>
                <Plus size={15} /> Add card
              </button>
            )}
          </fieldset>
        )}
      </Section>
    )
  }

  return (
    <div className="space-y-2.5">
      <p className="ctc-muted" style={{ margin: 0, fontSize: 13 }}>
        Open a section to change its words. To highlight words type **words**; to link them type [words](/tours).
      </p>

      <Section
        title="Top banner"
        edited={Boolean(hero)}
        onReset={() => onChange((blocks) => blocks.filter((b) => b.blockType !== 'hero'))}
      >
        <Field label="Title" value={hero ? hero.title || '' : ABOUT_HERO.title} onChange={(title) => changeHero({ title })} />
        <Field
          label="Subtitle"
          value={hero ? hero.subtitle || '' : ABOUT_HERO.subtitle}
          onChange={(subtitle) => changeHero({ subtitle })}
        />
        <ImageUploader
          label="Banner photo"
          aspectRatio="wide"
          mediaOnly
          value={hero?.image?.url || ABOUT_HERO.image}
          onChange={(url, id) => changeHero({ image: id ? { id, url } : null })}
        />
      </Section>

      <Section
        title="Welcome"
        edited={welcome.length > 0}
        onReset={() => onChange((blocks) => blocks.filter((b) => !welcome.some((w) => w._tempId === b._tempId)))}
      >
        {welcome.length === 0 ? (
          <button
            type="button"
            className="ctc-btn"
            onClick={() => onChange((blocks) => [...blocks, newBlock('richText', { _startFrom: BUILT_IN_PAGES.about.html })])}
          >
            Edit the welcome text
          </button>
        ) : (
          welcome.map((block) => (
            <PageTextEditor
              key={block._tempId}
              value={block.content}
              startFrom={block._startFrom}
              onChange={(content) =>
                onChange((blocks) => blocks.map((b) => (b._tempId === block._tempId ? { ...b, content } : b)))
              }
            />
          ))
        )}
      </Section>

      {ABOUT_SECTION_KEYS.map(renderSection)}
    </div>
  )
}

export default AboutSectionsEditor
