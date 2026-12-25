'use client'

import React, { useEffect, useState } from 'react'
import { toast } from '@payloadcms/ui'

export const LEAD_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'] as const

interface Props {
  id: string
  status?: string | null
  name?: string | null
  onChanged?: (status: string) => void
}

/** Changes a lead's status in place, without opening the record. */
export const LeadStatusSelect: React.FC<Props> = ({ id, status, name, onChanged }) => {
  const [value, setValue] = useState(status || 'Pending')
  const [saving, setSaving] = useState(false)

  useEffect(() => setValue(status || 'Pending'), [status])

  const handleChange = async (next: string) => {
    const previous = value
    setValue(next)
    setSaving(true)
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      if (!res.ok) throw new Error(String(res.status))
      toast.success(`${name || 'Lead'} marked ${next.toLowerCase()}`)
      onChanged?.(next)
    } catch {
      setValue(previous)
      toast.error('Status was not saved. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <select
      className={`ctc-status ctc-status--${value.toLowerCase()}`}
      value={value}
      disabled={saving}
      aria-label={`Status for ${name || 'lead'}`}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => handleChange(e.target.value)}
    >
      {LEAD_STATUSES.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}
