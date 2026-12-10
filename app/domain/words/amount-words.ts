import type { Currency } from '#shared/types/draft'
import type { Cents } from '../money/cents'
import { capitalize } from '../text'
import { numberToWordsEn } from './en'
import { numberToWordsUk, pluralUk, type Gender, type PluralForms } from './uk'

const CURRENCY_UK: Record<Currency, { forms: PluralForms; gender: Gender }> = {
  UAH: { forms: ['гривня', 'гривні', 'гривень'], gender: 'feminine' },
  EUR: { forms: ['євро', 'євро', 'євро'], gender: 'masculine' },
  USD: { forms: ['долар', 'долари', 'доларів'], gender: 'masculine' },
}

const CURRENCY_EN: Record<Currency, string> = {
  UAH: 'UAH',
  EUR: 'EURO',
  USD: 'USD',
}

function splitCents(cents: Cents): [whole: number, fraction: string] {
  return [Math.floor(cents / 100), String(cents % 100).padStart(2, '0')]
}

export function amountInWordsUk(cents: Cents, currency: Currency): string {
  const [whole, fraction] = splitCents(cents)
  const { forms, gender } = CURRENCY_UK[currency]
  return `${numberToWordsUk(whole, gender)} ${pluralUk(whole, forms)} ${fraction} коп.`
}

export function amountInWordsEn(cents: Cents, currency: Currency): string {
  const [whole, fraction] = splitCents(cents)
  return capitalize(`${numberToWordsEn(whole)} ${CURRENCY_EN[currency]} ${fraction} cents`)
}
