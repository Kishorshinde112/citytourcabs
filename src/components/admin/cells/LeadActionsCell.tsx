'use client'

import React from 'react'
import type { DefaultCellComponentProps } from 'payload'
import { LeadContactActions } from '../leads/LeadContactActions'

export const LeadActionsCell: React.FC<DefaultCellComponentProps> = ({ rowData }) => (
  <LeadContactActions phone={rowData?.phone} name={rowData?.name} route={rowData?.route} />
)

export default LeadActionsCell
