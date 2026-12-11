import type { Basis, Draft } from '#shared/types/draft'
import { DRIVERS, VEHICLES } from '#shared/carrier'
import { emptyCounterparty } from './counterparty'
import { addDays, PAYMENT_TERM_DAYS, todayIso, yearOf } from './dates'
import { emptyPoint } from './route'

export function emptyBasis(): Basis {
  return { combined: false, contractNumber: '', contractDate: '', orderNumber: '', orderDate: '' }
}

export function createDraft(): Draft {
  const date = todayIso()
  return {
    number: null,
    date,
    paymentDeadline: addDays(date, PAYMENT_TERM_DAYS),
    documentSet: 'rakhunok-akt',
    counterparty: emptyCounterparty(),
    trip: {
      kind: 'international',
      vehicle: VEHICLES[0]!,
      driver: DRIVERS[0]!,
      route: [emptyPoint(), emptyPoint()],
      splitAmounts: [],
    },
    payment: {
      amount: null,
      currency: 'EUR',
      includesVat: true,
      vatPercent: 0,
      rateDate: date,
    },
    basis: emptyBasis(),
  }
}

export function draftProblems(draft: Draft): string[] {
  const problems: string[] = []
  if (!draft.number) problems.push('Вкажіть номер документа')
  if (draft.documentSet === 'invoice' && draft.trip.route.some(point => !point.en.trim())) {
    problems.push('Вкажіть назви пунктів маршруту англійською')
  }
  return problems
}

export function documentNumber(draft: Draft): string {
  return `${draft.number ?? ''}/${yearOf(draft.date)}`
}
