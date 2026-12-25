'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@payloadcms/ui'
import { CalendarCheck, CalendarClock, Download, ImageUp, Inbox, MapPin, PhoneCall, Plus, RefreshCw, Settings } from 'lucide-react'
import { formatTripDate, indiaDate, timeAgo } from '@/shared/lib/date'
import { LeadContactActions } from './leads/LeadContactActions'
import { LeadStatusSelect } from './leads/LeadStatusSelect'

interface Lead {
  id: string
  name: string
  phone: string
  route?: string
  vehicle?: string
  date?: string
  pickup_time?: string
  pickup_address?: string
  status?: string
  createdAt?: string
}

interface LeadList {
  docs: Lead[]
  totalDocs: number
}

interface DashboardData {
  pending: LeadList
  today: LeadList
  tomorrow: LeadList
  all: LeadList
}

const LEADS_URL = '/admin/collections/bookings'

async function fetchLeads(query: string): Promise<LeadList> {
  const res = await fetch(`/api/bookings?${query}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Leads request failed (${res.status})`)
  return res.json()
}

const LeadRow: React.FC<{ lead: Lead; detail: string; onChanged: () => void }> = ({ lead, detail, onChanged }) => (
  <li className="ctc-lead">
    <div className="ctc-lead__main">
      <Link href={`${LEADS_URL}/${encodeURIComponent(lead.id)}`} className="ctc-lead__name">
        {lead.name}
      </Link>
      <div className="ctc-lead__route">{lead.route || 'Trip not specified'}</div>
      <div className="ctc-lead__detail">{detail}</div>
    </div>
    <div className="ctc-lead__side">
      <LeadStatusSelect id={lead.id} name={lead.name} status={lead.status} onChanged={onChanged} />
      <LeadContactActions phone={lead.phone} name={lead.name} route={lead.route} />
    </div>
  </li>
)

export const DashboardView: React.FC = () => {
  const { user } = useAuth()
  const isAdmin = (user as { role?: string } | null)?.role === 'admin'
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    setRefreshing(true)
    try {
      const [pending, today, tomorrow, all] = await Promise.all([
        fetchLeads('status=Pending&limit=8'),
        fetchLeads(`date=${indiaDate()}&active=1&limit=20`),
        fetchLeads(`date=${indiaDate(1)}&active=1&limit=20`),
        fetchLeads('limit=1'),
      ])
      setData({ pending, today, tomorrow, all })
      setError(false)
    } catch (err) {
      console.error('[Dashboard]', err)
      setError(true)
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const dateFilter = (offset: number) => `${LEADS_URL}?where[date][equals]=${indiaDate(offset)}`
  const stats = [
    { label: 'Waiting for a call', value: data?.pending.totalDocs, href: `${LEADS_URL}?where[status][equals]=Pending`, icon: PhoneCall, tone: 'attention' },
    { label: 'Trips today', value: data?.today.totalDocs, href: dateFilter(0), icon: CalendarCheck },
    { label: 'Trips tomorrow', value: data?.tomorrow.totalDocs, href: dateFilter(1), icon: CalendarClock },
    { label: 'All leads', value: data?.all.totalDocs, href: LEADS_URL, icon: Inbox },
  ]

  const tripDetail = (lead: Lead) =>
    [lead.pickup_time || 'Pickup time not set', lead.vehicle, lead.pickup_address].filter(Boolean).join(' · ')

  const trips = [
    { title: 'Today', list: data?.today, empty: 'No trips today.' },
    { title: 'Tomorrow', list: data?.tomorrow, empty: 'No trips tomorrow.' },
  ]

  return (
    <div className="ctc-dash">
      <header className="ctc-dash__head">
        <div>
          <h1>Dashboard</h1>
          <p className="ctc-muted">{formatTripDate(indiaDate())}</p>
        </div>
        <div className="ctc-dash__actions">
          <button type="button" className="ctc-btn" onClick={load} disabled={refreshing}>
            <RefreshCw size={15} aria-hidden="true" /> {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          {isAdmin && (
            <Link href={`${LEADS_URL}/create`} className="ctc-btn ctc-btn--primary">
              <Plus size={15} aria-hidden="true" /> Add lead
            </Link>
          )}
        </div>
      </header>

      {error && (
        <div className="ctc-alert" role="alert">
          <span>Leads could not be loaded. Check your connection, then try again.</span>
          <button type="button" className="ctc-btn" onClick={load}>
            Try again
          </button>
        </div>
      )}

      <nav className="ctc-stats" aria-label="Lead summary">
        {stats.map(({ label, value, href, icon: StatIcon, tone }) => (
          <Link key={label} href={href} className={`ctc-stat${tone && value ? ` ctc-stat--${tone}` : ''}`}>
            <span className="ctc-stat__label">
              <StatIcon size={16} aria-hidden="true" /> {label}
            </span>
            <span className="ctc-stat__value">{value ?? '–'}</span>
          </Link>
        ))}
      </nav>

      <div className="ctc-dash__grid">
        <section className="ctc-panel" aria-labelledby="ctc-pending">
          <div className="ctc-panel__head">
            <h2 id="ctc-pending">Waiting for a call</h2>
            <Link href={`${LEADS_URL}?where[status][equals]=Pending`} className="ctc-link">
              See all pending
            </Link>
          </div>
          {!data ? (
            <p className="ctc-panel__empty">{error ? 'Not loaded.' : 'Loading leads…'}</p>
          ) : data.pending.docs.length === 0 ? (
            <p className="ctc-panel__empty">Every lead has been followed up.</p>
          ) : (
            <ul className="ctc-leads">
              {data.pending.docs.map((lead) => (
                <LeadRow
                  key={lead.id}
                  lead={lead}
                  detail={`Travels ${formatTripDate(lead.date || '') || 'date not set'} · received ${timeAgo(lead.createdAt)}`}
                  onChanged={load}
                />
              ))}
            </ul>
          )}
        </section>

        <div className="ctc-dash__side">
          <section className="ctc-panel" aria-labelledby="ctc-trips">
            <div className="ctc-panel__head">
              <h2 id="ctc-trips">Upcoming trips</h2>
            </div>
            {trips.map(({ title, list, empty }) => (
              <div key={title}>
                <h3 className="ctc-panel__sub">{title}</h3>
                {!list ? (
                  <p className="ctc-panel__empty">{error ? 'Not loaded.' : 'Loading trips…'}</p>
                ) : list.docs.length === 0 ? (
                  <p className="ctc-panel__empty">{empty}</p>
                ) : (
                  <ul className="ctc-leads">
                    {list.docs.map((lead) => (
                      <LeadRow key={lead.id} lead={lead} detail={tripDetail(lead)} onChanged={load} />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>

          <section className="ctc-panel" aria-labelledby="ctc-shortcuts">
            <div className="ctc-panel__head">
              <h2 id="ctc-shortcuts">Shortcuts</h2>
            </div>
            <div className="ctc-shortcuts">
              {isAdmin && (
                <>
                  <Link href="/admin/collections/tours"><MapPin size={16} aria-hidden="true" /> Edit tours and prices</Link>
                  <Link href="/admin/collections/media/create"><ImageUp size={16} aria-hidden="true" /> Upload a photo</Link>
                  <Link href="/admin/globals/site-settings"><Settings size={16} aria-hidden="true" /> Phone, email and popup</Link>
                </>
              )}
              <a href="/api/bookings/export" download><Download size={16} aria-hidden="true" /> Export leads to CSV</a>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default DashboardView
