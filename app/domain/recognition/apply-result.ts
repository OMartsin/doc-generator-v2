import type { Draft, RoutePoint } from '#shared/types/draft'
import type { RecognitionResult, RecognizedField } from '#shared/types/recognition'
import { fullDriverName } from '#shared/carrier'
import { emptyCounterparty, normalizeSignerPosition } from '../counterparty'
import { emptyBasis } from '../draft'

export type SourceMap = Partial<Record<RecognizedField, string>>

function assignDefined<T extends object>(target: T, values: Partial<T>): void {
  for (const [key, value] of Object.entries(values)) {
    if (value !== null && value !== undefined && value !== '') (target as Record<string, unknown>)[key] = value
  }
}

function applyRoute(draft: Draft, route: RoutePoint[], splitAmounts: number[], splitAllowed: boolean): void {
  if (route.length < 2) return
  draft.trip.route = splitAllowed ? route : [route[0]!, route.at(-1)!]
  draft.trip.splitAmounts = splitAllowed ? splitAmounts.slice(0, route.length - 2) : []
}

function hasValues(values: object): boolean {
  return Object.values(values).some(value => value !== null && value !== undefined && value !== '')
}

export function applyRecognition(draft: Draft, result: RecognitionResult, splitAllowed: boolean): SourceMap {
  if (result.counterparty.edrpou || result.counterparty.fullName) draft.counterparty = emptyCounterparty()
  if (hasValues(result.basis)) draft.basis = emptyBasis()
  assignDefined(draft.counterparty, result.counterparty)
  assignDefined(draft.basis, result.basis)
  draft.counterparty.signerPosition = normalizeSignerPosition(draft.counterparty.signerPosition)

  if (result.amount !== null) draft.payment.amount = result.amount
  if (result.currency) draft.payment.currency = result.currency
  if (result.amountIncludesVat !== null) draft.payment.includesVat = result.amountIncludesVat
  if (result.rateDate) draft.payment.rateDate = result.rateDate
  if (result.vehicle) draft.trip.vehicle = result.vehicle
  if (result.driver) draft.trip.driver = fullDriverName(result.driver)
  applyRoute(draft, result.route, result.splitAmounts, splitAllowed)

  return Object.fromEntries(result.sources.map(({ field, source }) => [field, source]))
}
