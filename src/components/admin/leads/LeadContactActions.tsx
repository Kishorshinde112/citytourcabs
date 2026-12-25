'use client'

import React, { useState } from 'react'
import { Check, Copy, MessageCircle, Phone } from 'lucide-react'
import { normalizeIndianPhone, whatsappLink } from './phone'

interface Props {
  phone?: string | null
  name?: string | null
  route?: string | null
}

/** Call, WhatsApp and copy controls shared by the dashboard, leads table and lead drawer. */
export const LeadContactActions: React.FC<Props> = ({ phone, name, route }) => {
  const [copied, setCopied] = useState(false)
  if (!phone) return <span className="ctc-muted">No phone</span>

  const { telNumber } = normalizeIndianPhone(phone)
  const who = name || 'customer'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(telNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this number:', telNumber)
    }
  }

  return (
    <span className="ctc-contact" onClick={(e) => e.stopPropagation()}>
      <a href={`tel:${telNumber}`} className="ctc-contact__btn ctc-contact__btn--call" aria-label={`Call ${who}`}>
        <Phone size={14} aria-hidden="true" /> Call
      </a>
      <a
        href={whatsappLink(phone, name || undefined, route || undefined)}
        target="_blank"
        rel="noopener noreferrer"
        className="ctc-contact__btn ctc-contact__btn--wa"
        aria-label={`WhatsApp ${who}`}
      >
        <MessageCircle size={14} aria-hidden="true" /> WhatsApp
      </a>
      <button
        type="button"
        className="ctc-contact__btn ctc-contact__btn--copy"
        onClick={handleCopy}
        aria-label={copied ? 'Number copied' : `Copy ${who}'s number`}
        title={copied ? 'Copied' : 'Copy number'}
      >
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </button>
    </span>
  )
}
