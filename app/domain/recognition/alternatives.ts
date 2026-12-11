import type { Currency, Draft } from '#shared/types/draft'
import type { FieldAlternative, RecognizedField } from '#shared/types/recognition'
import { fullDriverName } from '#shared/carrier'
import { normalizeSignerPosition } from '../counterparty'
import { CURRENCIES } from '../money/currency'

export type DraftUpdate = (draft: Draft) => void

export const ALTERNATIVE_LABELS: Partial<Record<RecognizedField, string>> = {
  fullName: 'Назва', shortName: 'Скорочена назва', edrpou: 'ЄДРПОУ', ipn: 'ІПН', address: 'Адреса',
  iban: 'IBAN', bank: 'Банк', phone: 'Телефон', signerPosition: 'Посада', signerName: 'Підписант',
  contractNumber: '№ договору', contractDate: 'Дата договору', orderNumber: '№ заявки', orderDate: 'Дата заявки',
  amount: 'Сума', currency: 'Валюта', vehicle: 'Автомобіль', driver: 'Водій', rateDate: 'Дата курсу',
}

type TextField = 'fullName' | 'shortName' | 'edrpou' | 'ipn' | 'address' | 'iban' | 'bank' | 'phone' | 'signerName'
type BasisField = 'contractNumber' | 'contractDate' | 'orderNumber' | 'orderDate'

const TEXT_FIELDS: TextField[] = ['fullName', 'shortName', 'edrpou', 'ipn', 'address', 'iban', 'bank', 'phone', 'signerName']
const BASIS_FIELDS: BasisField[] = ['contractNumber', 'contractDate', 'orderNumber', 'orderDate']
const DATE_FIELDS: RecognizedField[] = ['contractDate', 'orderDate', 'rateDate']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function parseAmount(value: string): number | null {
  const cleaned = value.replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, '')
  const amount = Number(cleaned)
  return cleaned && Number.isFinite(amount) && amount > 0 ? amount : null
}

function isOneOf<T extends string>(list: readonly T[], value: string): value is T {
  return (list as readonly string[]).includes(value)
}

export function alternativeUpdate({ field, value }: FieldAlternative): DraftUpdate | null {
  if (DATE_FIELDS.includes(field) && !ISO_DATE.test(value)) return null
  if (isOneOf(TEXT_FIELDS, field)) return draft => { draft.counterparty[field] = value }
  if (isOneOf(BASIS_FIELDS, field)) return draft => { draft.basis[field] = value }
  switch (field) {
    case 'signerPosition': return draft => { draft.counterparty.signerPosition = normalizeSignerPosition(value) }
    case 'rateDate': return draft => { draft.payment.rateDate = value }
    case 'vehicle': return draft => { draft.trip.vehicle = value }
    case 'driver': return draft => { draft.trip.driver = fullDriverName(value) }
    case 'currency': return isOneOf(CURRENCIES, value) ? draft => { draft.payment.currency = value as Currency } : null
    case 'amount': {
      const amount = parseAmount(value)
      return amount === null ? null : draft => { draft.payment.amount = amount }
    }
    default: return null
  }
}
