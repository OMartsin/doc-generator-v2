import type { Counterparty, CounterpartyRole } from '#shared/types/draft'
import { capitalize } from './text'

export const ROLE_LABELS: Record<CounterpartyRole, { uk: string; en: string }> = {
  customer: { uk: 'Замовник', en: 'Customer' },
  forwarder: { uk: 'Експедитор', en: 'Forwarder' },
}

export function emptyCounterparty(): Counterparty {
  return {
    role: 'forwarder',
    fullName: '',
    shortName: '',
    edrpou: '',
    ipn: '',
    address: '',
    iban: '',
    bank: '',
    phone: '',
    signerPosition: 'Директор',
    signerName: '',
  }
}

export function normalizeSignerPosition(position: string): string {
  return capitalize(position.trim())
}

export function normalizeIban(iban: string): string {
  return iban.replace(/\s+/g, '').toUpperCase()
}

export function mfoFromIban(iban: string): string {
  const normalized = normalizeIban(iban)
  return normalized.startsWith('UA') && normalized.length === 29 ? normalized.slice(4, 10) : ''
}
