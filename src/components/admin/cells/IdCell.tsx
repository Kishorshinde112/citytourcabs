'use client'

import React from 'react'
import Link from 'next/link'
import type { DefaultCellComponentProps } from 'payload'

/** Short booking reference that opens the lead. */
export const IdCell: React.FC<DefaultCellComponentProps> = ({ cellData, collectionSlug }) => {
  const id = String(cellData || '')
  if (!id) return <span className="ctc-muted">—</span>
  const label = id.length > 18 ? `${id.slice(0, id.startsWith('BK-') ? 7 : 6)}…${id.slice(-4)}` : id
  return (
    <Link href={`/admin/collections/${collectionSlug || 'bookings'}/${encodeURIComponent(id)}`} className="ctc-ref" title={id}>
      {label}
    </Link>
  )
}

export default IdCell
