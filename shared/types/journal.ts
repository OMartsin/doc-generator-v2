import type { Counterparty, Currency, DocumentSet, Draft } from './draft'

export interface JournalSummary {
  id: number
  year: number
  number: number
  documentDate: string
  documentSet: DocumentSet
  counterpartyName: string
  totalCents: number
  currency: Currency
  updatedAt: string
}

export interface JournalEntry extends JournalSummary {
  draft: Draft
}

export interface JournalSaveRequest {
  draft: Draft
  totalCents: number
  currency: Currency
  overwrite: boolean
}

export interface JournalConflict {
  existing: JournalSummary
}

export interface DirectoryCounterparty {
  key: string
  counterparty: Counterparty
}
