'use client'

import React from 'react'
import type { DefaultCellComponentProps } from 'payload'
import { formatTripDate, relativeTripDay } from '@/shared/lib/date'

export const TripDateCell: React.FC<DefaultCellComponentProps> = ({ cellData }) => {
  const value = typeof cellData === 'string' ? cellData : ''
  if (!value) return <span className="ctc-muted">—</span>
  const day = relativeTripDay(value)
  return (
    <span title={value}>
      {formatTripDate(value)}
      {day && <span className={`ctc-day ctc-day--${day.toLowerCase()}`}>{day}</span>}
    </span>
  )
}

export default TripDateCell
