import type { Currency, DocumentSet } from '#shared/types/draft'
import type { Cents } from './cents'

export type Rates = Record<Currency, number>

export const CURRENCIES: Currency[] = ['UAH', 'EUR', 'USD']

export function documentCurrency(set: DocumentSet): Currency {
  return set === 'invoice' ? 'EUR' : 'UAH'
}

export function needsConversion(from: Currency, to: Currency): boolean {
  return from !== to
}

export function convert(amount: Cents, from: Currency, to: Currency, rates: Rates): Cents {
  if (from === to) return amount
  return Math.round((amount * rates[from]) / rates[to])
}
