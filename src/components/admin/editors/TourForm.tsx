'use client'

import React from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { priceNumber, DEFAULT_RATE_COLUMNS, MAX_RATE_COLUMNS, readRateCell } from '@/modules/tours/rateColumns'
import { TOUR_TEXT_FIELDS, type TourText } from '@/modules/tours/pageText'
import GoogleSearchPreview from './GoogleSearchPreview'
import { ImageUploader } from './ImageUploader'
import PricingTableEditor from './PricingTableEditor'

const sectionId = (id: string) => `ctc-tour-${id}`

/** Opens a section if it is folded, scrolls to it and marks it briefly. */
export function goToSection(id: string) {
  const el = document.getElementById(sectionId(id))
  if (!el) return
  if (el instanceof HTMLDetailsElement) el.open = true
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  el.classList.add('ctc-part--picked')
  setTimeout(() => el.classList.remove('ctc-part--picked'), 1600)
}

const Part: React.FC<{ id: string; title: string; hint: string; open?: boolean; children: React.ReactNode }> = ({
  id,
  title,
  hint,
  open,
  children,
}) => (
  <details id={sectionId(id)} className="ctc-part" open={open}>
    <summary>
      <h2>{title}</h2>
      <p>{hint}</p>
    </summary>
    <div className="ctc-part__body">{children}</div>
  </details>
)

const Field: React.FC<{
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}> = ({ label, value, onChange, placeholder, rows }) => (
  <label className="ctc-field">
    <span>{label}</span>
    {rows ? (
      <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    )}
  </label>
)

const RowButtons: React.FC<{ name: string; index: number; count: number; onChange: (move: 'up' | 'down' | 'remove') => void }> = ({
  name,
  index,
  count,
  onChange,
}) => (
  <span className="ctc-row__buttons">
    <button type="button" className="ctc-text__btn" title="Move up" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => onChange('up')}>
      <ArrowUp size={16} />
    </button>
    <button type="button" className="ctc-text__btn" title="Move down" aria-label={`Move ${name} down`} disabled={index === count - 1} onClick={() => onChange('down')}>
      <ArrowDown size={16} />
    </button>
    <button type="button" className="ctc-text__btn" title="Remove" aria-label={`Remove ${name}`} onClick={() => onChange('remove')}>
      <Trash2 size={16} />
    </button>
  </span>
)

function changeRow<T>(rows: T[], index: number, move: 'up' | 'down' | 'remove'): T[] {
  const next = [...rows]
  const [row] = next.splice(index, 1)
  if (move !== 'remove') next.splice(move === 'up' ? index - 1 : index + 1, 0, row)
  return next
}

/** The "from" price used on cards, in Google and in the chat; it is not shown on the tour's own page. */
export const StartingPrice: React.FC<{ doc: any; onChange: (value: string) => void }> = ({ doc, onChange }) => {
  // The starting price is stored separately from the rate table, so point out when they disagree.
  const columnCount = Math.min(doc.rateColumns?.length || DEFAULT_RATE_COLUMNS.length, MAX_RATE_COLUMNS)
  const lowestRate = Math.min(
    ...doc.rates.map((row: any) => priceNumber(readRateCell(row, columnCount, 0))).filter(Boolean),
  )
  const suggestedPrice =
    Number.isFinite(lowestRate) && lowestRate !== priceNumber(doc.startingPrice)
      ? `₹${lowestRate.toLocaleString('en-IN')}`
      : ''

  return (
    <>
      <Field
        label="Starting price"
        value={doc.startingPrice}
        placeholder="₹2,300"
        onChange={onChange}
      />
      {suggestedPrice && (
        <p className="ctc-text__notice">
          The lowest price below is {suggestedPrice}, but the starting price is {doc.startingPrice || 'empty'}.{' '}
          <button type="button" className="ctc-link" onClick={() => onChange(suggestedPrice)}>
            Use {suggestedPrice}
          </button>
        </p>
      )}
    </>
  )
}

interface Props {
  doc: any
  updateDoc: (updater: (prev: any) => any) => void
  standardText: TourText
  shownSeo: { title?: string; description?: string }
  isNew: boolean
}

export const TourForm: React.FC<Props> = ({ doc, updateDoc, standardText, shownSeo, isNew }) => {
  const set = (values: object) => updateDoc((prev) => ({ ...prev, ...values }))
  const editRow = (list: 'attractions' | 'rules', index: number, values: object) =>
    updateDoc((prev) => ({
      ...prev,
      [list]: prev[list].map((row: any, i: number) => (i === index ? { ...row, ...values } : row)),
    }))
  const moveRow = (list: 'attractions' | 'rules', index: number, move: 'up' | 'down' | 'remove') =>
    updateDoc((prev) => ({ ...prev, [list]: changeRow(prev[list], index, move) }))

  return (
    <div className="ctc-parts">
      <Part id="basics" title="Name & photo" hint="Tour name, headings, description and banner photo." open={isNew}>
        <Field label="Tour name" value={doc.title} placeholder="e.g. Lonavala Trip" onChange={(title) => set({ title })} />
        <Field
          label="Big heading on the page"
          value={doc.pageText.heading}
          placeholder={standardText.heading}
          onChange={(heading) => updateDoc((prev) => ({ ...prev, pageText: { ...prev.pageText, heading } }))}
        />
        <Field label="Line under the heading" value={doc.subtitle} onChange={(subtitle) => set({ subtitle })} />
        <Field label="Description" rows={5} value={doc.description} onChange={(description) => set({ description })} />
        <ImageUploader
          label="Banner photo"
          aspectRatio="wide"
          helperText="Upload a photo, or choose one you already have."
          value={doc.heroImage}
          onChange={(heroImage) => set({ heroImage })}
        />
      </Part>

      <Part id="prices" title="Prices" hint="Starting price, packages and the price for each vehicle.">
        <StartingPrice doc={doc} onChange={(startingPrice) => set({ startingPrice })} />
        <PricingTableEditor
          rateColumns={doc.rateColumns}
          rates={doc.rates}
          tempoTraveller13Rate={doc.tempoTraveller13Rate}
          tempoTraveller17Rate={doc.tempoTraveller17Rate}
          coverageDetails={doc.coverageDetails}
          onChange={set}
        />
      </Part>

      <Part id="places" title={`Places to visit (${doc.attractions.length})`} hint="Add, change or reorder places.">
        {doc.attractions.map((place: any, i: number) => (
          <div key={place.id || i} className="ctc-row ctc-row--place">
            <input
              type="text"
              aria-label={`Place ${i + 1} emoji`}
              value={place.emoji || ''}
              onChange={(e) => editRow('attractions', i, { emoji: e.target.value })}
            />
            <input
              type="text"
              aria-label={`Place ${i + 1} name`}
              placeholder="Place name"
              value={place.name || ''}
              onChange={(e) => editRow('attractions', i, { name: e.target.value })}
            />
            <RowButtons
              name={place.name || `place ${i + 1}`}
              index={i}
              count={doc.attractions.length}
              onChange={(move) => moveRow('attractions', i, move)}
            />
            <input
              type="text"
              aria-label={`Place ${i + 1} description`}
              placeholder="Short description"
              value={place.desc || ''}
              onChange={(e) => editRow('attractions', i, { desc: e.target.value })}
            />
          </div>
        ))}
        <button
          type="button"
          className="ctc-btn ctc-btn--primary"
          onClick={() =>
            updateDoc((prev) => ({
              ...prev,
              attractions: [...prev.attractions, { id: `att-${Date.now()}`, emoji: '📍', name: '', desc: '' }],
            }))
          }
        >
          <Plus size={16} aria-hidden="true" /> Add a place
        </button>
      </Part>

      <Part id="rules" title={`Rules (${doc.rules.length})`} hint="Tolls, cancellation and other rules.">
        {doc.rules.map((rule: any, i: number) => (
          <div key={rule.id || i} className="ctc-row ctc-row--rule">
            <textarea
              rows={2}
              aria-label={`Rule ${i + 1}`}
              placeholder="e.g. Toll and parking are extra."
              value={rule.text}
              onChange={(e) => editRow('rules', i, { text: e.target.value })}
            />
            <RowButtons
              name={`rule ${i + 1}`}
              index={i}
              count={doc.rules.length}
              onChange={(move) => moveRow('rules', i, move)}
            />
          </div>
        ))}
        <button
          type="button"
          className="ctc-btn ctc-btn--primary"
          onClick={() => updateDoc((prev) => ({ ...prev, rules: [...prev.rules, { id: `r-${Date.now()}`, text: '' }] }))}
        >
          <Plus size={16} aria-hidden="true" /> Add a rule
        </button>
      </Part>

      <Part id="words" title="Small headings" hint="Optional. Leave a box empty to keep the grey text.">
        {TOUR_TEXT_FIELDS.filter(({ name }) => name !== 'heading').map(({ name, label }) => (
          <Field
            key={name}
            label={label}
            value={doc.pageText[name]}
            placeholder={standardText[name]}
            onChange={(value) => updateDoc((prev) => ({ ...prev, pageText: { ...prev.pageText, [name]: value } }))}
          />
        ))}
        <Field
          label="Places to visit heading"
          value={doc.attractionTitle}
          placeholder="Tour Highlights points to visit"
          onChange={(attractionTitle) => set({ attractionTitle })}
        />
      </Part>

      <Part id="google" title="Google search text" hint="Optional. How this tour looks in Google results.">
        <Field
          label={`Title (${(doc.seo?.title || '').length} letters, up to about 60 is best)`}
          value={doc.seo?.title || ''}
          onChange={(title) => updateDoc((prev) => ({ ...prev, seo: { ...prev.seo, title } }))}
        />
        <Field
          label={`Description (${(doc.seo?.description || '').length} letters, about 110 to 160 is best)`}
          rows={3}
          value={doc.seo?.description || ''}
          onChange={(description) => updateDoc((prev) => ({ ...prev, seo: { ...prev.seo, description } }))}
        />
        <GoogleSearchPreview title={shownSeo.title || doc.title} description={shownSeo.description} slug={`tours/${doc.slug}`} />
      </Part>

      <Part id="technical" title="Page address & order" hint="Rarely needed. Changing the address breaks old links to this tour.">
        <Field
          label="Page address: citytourcabs.in/tours/…"
          value={doc.slug.replace(/^\//, '')}
          placeholder="e.g. lonavala-trip"
          onChange={(slug) => set({ slug: slug.toLowerCase().replace(/\s+/g, '-') })}
        />
        <label className="ctc-field">
          <span>Position in the tour list (1 is first)</span>
          <input
            type="number"
            min={0}
            value={doc.displayOrder}
            onChange={(e) => set({ displayOrder: e.target.value === '' ? '' : Number(e.target.value) })}
          />
        </label>
        <Field
          label="Main address for Google (canonical), usually empty"
          value={doc.seo?.canonical || ''}
          onChange={(canonical) => updateDoc((prev) => ({ ...prev, seo: { ...prev.seo, canonical } }))}
        />
      </Part>
    </div>
  )
}

export default TourForm
