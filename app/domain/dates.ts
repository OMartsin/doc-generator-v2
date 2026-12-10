const MONTHS_GENITIVE = [
  'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
  'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня',
]

export const PAYMENT_TERM_DAYS = 14

function parts(iso: string): [year: string, month: string, day: string] {
  const [year = '', month = '', day = ''] = iso.split('-')
  return [year, month, day]
}

export function todayIso(): string {
  const now = new Date()
  return toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
}

export function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = parts(iso).map(Number) as [number, number, number]
  return toIso(new Date(year, month - 1, day + days))
}

export function yearOf(iso: string): number {
  return Number(parts(iso)[0])
}

export function formatDate(iso: string): string {
  const [year, month, day] = parts(iso)
  return `${day}.${month}.${year}`
}

export function actDateParts(iso: string): { day: string; month: string; year: string } {
  const [year, month, day] = parts(iso)
  return { day, month: MONTHS_GENITIVE[Number(month) - 1] ?? '', year }
}
