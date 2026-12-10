import type { Cents } from './cents'

const NBSP = ' '
const GROUPING_THRESHOLD = 10_000_00

export function formatAmount(cents: Cents): string {
  const [whole, fraction] = (cents / 100).toFixed(2).split('.')
  const grouped = cents >= GROUPING_THRESHOLD ? whole!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) : whole
  return `${grouped}.${fraction}`
}
