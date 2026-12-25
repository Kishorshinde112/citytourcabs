/**
 * One-time launch step: copies the approved tour details from src/data/tourContent.json into the
 * CMS, for the tours and fields that used to be fixed in the website code.
 *
 *   Preview only:  npx payload run src/cms/scripts/publishTourContent.ts
 *   Save changes:  CONFIRM_TOUR_UPDATE=YES npx payload run src/cms/scripts/publishTourContent.ts
 *
 * It uses the database in DATABASE_URI. Running it again replaces later admin edits to these fields.
 * The previous version of every changed tour is saved in data/ first.
 */
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { TOUR_CONTENT, type TourContent } from '@/modules/tours/content'

const FIELDS: Record<string, (keyof TourContent)[]> = {
  'mumbai-darshan': ['attractions', 'coverageDetails'],
  'lonavala-trip': ['rules'],
  'alibaug-sightseeing': ['attractions', 'rules'],
  'mahabaleshwar-sightseeing': ['startingPrice', 'rateColumns', 'rates', 'attractions', 'rules'],
  'matheran-sightseeing': ['rules'],
  'shirdi-tour': ['rules'],
  ashtavinayak: ['rules'],
  '3-jyotirlinga-in-maharashtra': ['rules'],
  'igatpuri-tour': ['attractions', 'rules'],
  'konkan-darshan': ['description', 'attractions', 'rules'],
}

/** Comparable form of a field: ignores row IDs and empty cells the CMS adds. */
const simplify = (value: any): string =>
  JSON.stringify(
    Array.isArray(value)
      ? value.map((row) =>
          Object.fromEntries(
            Object.entries(row)
              .filter(([key, cell]) => key !== 'id' && cell)
              .sort(([a], [b]) => a.localeCompare(b)),
          ),
        )
      : value || '',
  )

const describe = (value: any): string =>
  Array.isArray(value)
    ? value.map((row) => row.name || row.text || row.colName || Object.entries(row).filter(([key, cell]) => key !== 'id' && cell).map(([, cell]) => cell).join(' ')).join(' / ')
    : String(value || '(empty)')

async function run() {
  const save = process.env.CONFIRM_TOUR_UPDATE === 'YES'
  const payload = await getPayload({ config })
  const updates: { doc: any; data: any }[] = []

  for (const [slug, fields] of Object.entries(FIELDS)) {
    const { docs } = await payload.find({ collection: 'tours', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    const doc = docs[0] as any
    const block = doc?.layout?.find((b: any) => b.blockType === 'tourDetails')
    if (!block) {
      console.log(`\n${slug}: skipped, no tour details in the CMS`)
      continue
    }

    const content = TOUR_CONTENT[slug]
    const data: any = {}
    const nextBlock = { ...block }
    for (const field of fields) {
      const current = field === 'startingPrice' ? doc.startingPrice : block[field]
      if (simplify(current) === simplify(content[field])) continue
      console.log(`\n${slug} · ${field}\n  now: ${describe(current)}\n  new: ${describe(content[field])}`)
      if (field === 'startingPrice') data.startingPrice = content.startingPrice
      else {
        nextBlock[field] = content[field]
        data.layout = doc.layout.map((b: any) => (b === block ? nextBlock : b))
      }
    }
    if (Object.keys(data).length > 0) updates.push({ doc, data })
    else console.log(`\n${slug}: already up to date`)
  }

  if (updates.length === 0) {
    console.log('\nNothing to change.')
  } else if (!save) {
    console.log(`\nPreview only: ${updates.length} tour(s) would change. Nothing was saved.`)
  } else {
    fs.mkdirSync('data', { recursive: true })
    const backup = path.resolve('data', `tours-before-update-${Date.now()}.json`)
    fs.writeFileSync(backup, JSON.stringify(updates.map((u) => u.doc), null, 2))
    console.log(`\nPrevious versions saved to ${backup}`)
    for (const { doc, data } of updates) {
      await payload.update({ collection: 'tours', id: doc.id, data })
      console.log(`Updated ${doc.slug}`)
    }
    console.log('Done. The website shows the changes within about 5 minutes.')
  }
  process.exit(0)
}

await run().catch((err) => {
  console.error('Tour update failed:', err)
  process.exit(1)
})
