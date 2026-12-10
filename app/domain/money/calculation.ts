import type { Currency, Draft, RoutePoint } from '#shared/types/draft'
import { addVat, sum, toCents, withoutVat, type Cents } from './cents'
import { convert, documentCurrency, needsConversion, type Rates } from './currency'

export interface LegAmount {
  from: RoutePoint
  to: RoutePoint
  withVat: Cents
  withoutVat: Cents
}

export interface Calculation {
  currency: Currency
  rate: number | null
  totalWithVat: Cents
  totalWithoutVat: Cents
  totalVat: Cents
  legs: LegAmount[]
  errors: string[]
}

export function calculate(draft: Draft, rates: Rates | null): Calculation {
  const { payment, trip } = draft
  const currency = documentCurrency(draft.documentSet)
  const conversion = needsConversion(payment.currency, currency)
  const errors: string[] = []

  if (payment.amount === null) errors.push('Вкажіть загальну суму')
  if (conversion && !rates) errors.push('Немає курсу НБУ на дату курсу')
  if (trip.route.length < 2) errors.push('Маршрут має містити щонайменше два пункти')

  const source = toCents(payment.amount ?? 0)
  const converted = conversion && rates ? convert(source, payment.currency, currency, rates) : source
  const totalWithVat = payment.includesVat ? converted : addVat(converted, payment.vatPercent)
  const totalWithoutVat = withoutVat(totalWithVat, payment.vatPercent)

  const legs = splitIntoLegs(trip.route, trip.splitAmounts, totalWithVat, totalWithoutVat, payment.vatPercent)
  const fixedAmounts = trip.splitAmounts.slice(0, Math.max(legs.length - 1, 0))
  if (fixedAmounts.some(amount => typeof amount !== 'number' || Number.isNaN(amount))) {
    errors.push('Вкажіть суму кожної ділянки, крім останньої')
  } else if (legs.some(leg => leg.withVat <= 0)) {
    errors.push('Суми ділянок перевищують загальну суму')
  }

  return {
    currency,
    rate: conversion && rates ? rates[payment.currency] / rates[currency] : null,
    totalWithVat,
    totalWithoutVat,
    totalVat: totalWithVat - totalWithoutVat,
    legs,
    errors,
  }
}

function splitIntoLegs(
  route: RoutePoint[],
  splitAmounts: (number | null)[],
  totalWithVat: Cents,
  totalWithoutVat: Cents,
  vatPercent: number,
): LegAmount[] {
  const legCount = Math.max(route.length - 1, 0)
  const fixed = splitAmounts.slice(0, Math.max(legCount - 1, 0)).map(amount => toCents(amount ?? 0))
  const fixedWithoutVat = fixed.map(amount => withoutVat(amount, vatPercent))
  const withVatAmounts = [...fixed, totalWithVat - sum(fixed)]
  const withoutVatAmounts = [...fixedWithoutVat, totalWithoutVat - sum(fixedWithoutVat)]

  return route.slice(0, legCount).map((from, index) => ({
    from,
    to: route[index + 1]!,
    withVat: withVatAmounts[index]!,
    withoutVat: withoutVatAmounts[index]!,
  }))
}
