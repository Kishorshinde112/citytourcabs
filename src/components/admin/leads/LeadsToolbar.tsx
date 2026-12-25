'use client'

import React from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Download } from 'lucide-react'
import { indiaDate } from '@/shared/lib/date'
import { LEAD_STATUSES } from './LeadStatusSelect'

const STATUS_KEY = 'where[status][equals]'
const DATE_KEY = 'where[date][equals]'

export const LeadsToolbar: React.FC = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const status = searchParams?.get(STATUS_KEY) || ''
  const date = searchParams?.get(DATE_KEY) || ''

  const apply = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams?.toString() || '')
    next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    router.push(`${pathname}?${next.toString()}`)
  }

  const chip = (label: string, active: boolean, onClick: () => void) => (
    <button key={label} type="button" className="ctc-chip" aria-pressed={active} onClick={onClick}>
      {label}
    </button>
  )

  const days: [string, string][] = [
    ['Yesterday', indiaDate(-1)],
    ['Today', indiaDate()],
    ['Tomorrow', indiaDate(1)],
  ]

  return (
    <div className="ctc-toolbar">
      <div className="ctc-toolbar__group" role="group" aria-label="Filter by status">
        <span className="ctc-toolbar__label">Status</span>
        {chip('All', !status, () => apply(STATUS_KEY, ''))}
        {LEAD_STATUSES.map((s) => chip(s, status === s, () => apply(STATUS_KEY, s)))}
      </div>
      <div className="ctc-toolbar__group" role="group" aria-label="Filter by travel date">
        <span className="ctc-toolbar__label">Travel date</span>
        {days.map(([label, value]) =>
          chip(label, date === value, () => apply(DATE_KEY, date === value ? '' : value)),
        )}
        <input
          type="date"
          className="ctc-toolbar__date"
          aria-label="Pick a travel date"
          value={date}
          onChange={(e) => apply(DATE_KEY, e.target.value)}
        />
        {date && (
          <button type="button" className="ctc-link" onClick={() => apply(DATE_KEY, '')}>
            Clear date
          </button>
        )}
      </div>
      <a className="ctc-btn ctc-toolbar__export" href="/api/bookings/export" download>
        <Download size={15} aria-hidden="true" /> Export all leads
      </a>
    </div>
  )
}

export default LeadsToolbar
