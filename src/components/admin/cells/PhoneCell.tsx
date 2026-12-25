'use client'

import React from 'react'
import type { DefaultCellComponentProps } from 'payload'
import { normalizeIndianPhone } from '../leads/phone'

export const PhoneCell: React.FC<DefaultCellComponentProps> = ({ cellData }) => {
  const phone = typeof cellData === 'string' ? cellData : ''
  if (!phone) return <span className="ctc-muted">—</span>
  return <span className="ctc-phone">{normalizeIndianPhone(phone).telNumber || phone}</span>
}

export default PhoneCell
