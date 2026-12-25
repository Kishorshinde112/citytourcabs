export interface PhoneNormalizationResult {
  telNumber: string
  whatsappNumber: string
}

export function normalizeIndianPhone(rawPhone: string): PhoneNormalizationResult {
  const cleaned = (rawPhone || '').replace(/[^0-9+]/g, '')
  let digits = cleaned.replace(/\D/g, '')
  if (!digits) return { telNumber: '', whatsappNumber: '' }

  if (!cleaned.startsWith('+')) {
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
    if (digits.length === 10) digits = `91${digits}`
  }
  return { telNumber: `+${digits}`, whatsappNumber: digits }
}

export function whatsappLink(phone: string, name?: string, route?: string): string {
  const message = `Hello ${name || 'there'},\nThis is City Tour Cabs regarding your enquiry for ${
    route || 'our cab service'
  }. How can we assist you with your travel?`
  return `https://wa.me/${normalizeIndianPhone(phone).whatsappNumber}?text=${encodeURIComponent(message)}`
}
