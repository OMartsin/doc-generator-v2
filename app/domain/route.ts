import type { RoutePoint, TransportKind, Trip } from '#shared/types/draft'

const HOME_COUNTRY = 'україна'

export const BORDER_CROSSINGS = ['м/п Краковець', 'м/п Ягодин', 'м/п Рава-Руська', 'м/п Шегині', 'м/п Устилуг']

export function emptyPoint(): RoutePoint {
  return { uk: '', en: '' }
}

function countryOf(point: RoutePoint): string | null {
  const segments = point.uk.split(',')
  return segments.length > 1 ? segments.at(-1)!.trim().toLowerCase() : null
}

export function transportKindOf(route: RoutePoint[]): TransportKind | null {
  const countries = route.map(countryOf).filter(country => country !== null)
  if (countries.length === 0) return null
  return countries.every(country => country === HOME_COUNTRY) ? 'domestic' : 'international'
}

export function defaultVatPercent(kind: TransportKind): number {
  return kind === 'international' ? 0 : 20
}

export function isSplit(route: RoutePoint[]): boolean {
  return route.length > 2
}

export function splitRoute(trip: Trip): void {
  trip.route.splice(trip.route.length - 1, 0, emptyPoint())
  trip.splitAmounts.push(null)
}

export function removeSplitPoint(trip: Trip, index: number): void {
  const amounts = trip.splitAmounts
  if (index === trip.route.length - 2) {
    amounts.splice(index - 1, 1)
  } else {
    const [before, after] = [amounts[index - 1] ?? null, amounts[index] ?? null]
    const merged = before === null && after === null ? null : (before ?? 0) + (after ?? 0)
    amounts.splice(index - 1, 2, merged)
  }
  trip.route.splice(index, 1)
}

export function unsplitRoute(trip: Trip): void {
  trip.route = [trip.route[0]!, trip.route.at(-1)!]
  trip.splitAmounts = []
}
