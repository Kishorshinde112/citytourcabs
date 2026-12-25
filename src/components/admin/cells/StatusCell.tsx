'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import type { DefaultCellComponentProps } from 'payload'
import { LeadStatusSelect } from '../leads/LeadStatusSelect'

export const StatusCell: React.FC<DefaultCellComponentProps> = ({ cellData, rowData }) => {
  const router = useRouter()
  return (
    <LeadStatusSelect
      id={String(rowData?.id || '')}
      name={rowData?.name}
      status={typeof cellData === 'string' ? cellData : 'Pending'}
      onChanged={() => router.refresh()}
    />
  )
}

export default StatusCell
