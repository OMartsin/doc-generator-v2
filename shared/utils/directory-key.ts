import type { Counterparty } from '../types/draft'

export function directoryKey(counterparty: Counterparty): string {
  return counterparty.edrpou.trim() || counterparty.fullName.trim().toLowerCase()
}
