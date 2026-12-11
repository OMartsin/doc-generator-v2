import type { Basis, Draft, TransportKind } from '#shared/types/draft'
import type { LegAmount } from '../money/calculation'
import { formatDate } from '../dates'

const SERVICE: Record<'rakhunok' | 'akt', Record<TransportKind, string>> = {
  rakhunok: {
    international: 'Оплата за транспортні послуги з міжнародного транспортного перевезення вантажу',
    domestic: 'Оплата за транспортні послуги з перевезення вантажу',
  },
  akt: {
    international: 'Послуги по міжнародних транспортних перевезеннях вантажу',
    domestic: 'Послуги по транспортних перевезеннях вантажу',
  },
}

const SUBJECT: Record<TransportKind, string> = {
  international: 'Міжнародне вантажне перевезення',
  domestic: 'Вантажне перевезення',
}

export function subjectOf(kind: TransportKind): string {
  return SUBJECT[kind]
}

export function legDescription(document: 'rakhunok' | 'akt', draft: Draft, leg: LegAmount): string {
  const { kind, vehicle, driver } = draft.trip
  return `${SERVICE[document][kind]} автомобілем ${vehicle}, ${leg.from.uk} - ${leg.to.uk}, водій ${driver}`
}

export function invoiceLegDescription(leg: LegAmount): { en: string; uk: string } {
  return {
    en: `Payment for international transport services for cargo transportation, ${leg.from.en} - ${leg.to.en}`,
    uk: `Оплата за міжнародні транспортні послуги з перевезення вантажу, ${leg.from.uk} – ${leg.to.uk}`,
  }
}

function reference(title: string, number: string, date: string): string {
  const datePart = date ? ` від ${formatDate(date)}р.` : ''
  return `${title} № ${number}${datePart}`
}

interface BasisTitles {
  contract: string
  order: string
  combined: string
}

function references(basis: Basis, titles: BasisTitles): string[] {
  if (basis.combined) {
    return basis.contractNumber ? [reference(titles.combined, basis.contractNumber, basis.contractDate)] : []
  }
  const result: string[] = []
  if (basis.contractNumber) result.push(reference(titles.contract, basis.contractNumber, basis.contractDate))
  if (basis.orderNumber) result.push(reference(titles.order, basis.orderNumber, basis.orderDate))
  return result
}

export function rakhunokBasis(basis: Basis): string {
  return references(basis, { contract: 'Договір', order: 'Заявка', combined: 'Договір-заявка' }).join(', ')
}

export function aktBasis(basis: Basis): string {
  const parts = references(basis, { contract: 'договору', order: 'заявки', combined: 'договору-заявки' })
  const text = parts.length ? ` згідно ${parts.join(' та ')}` : ''
  return text.endsWith('.') ? text : `${text}.`
}
