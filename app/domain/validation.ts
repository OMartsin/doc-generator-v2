import { normalizeIban } from './counterparty'

const RNOKPP_WEIGHTS = [-1, 5, 7, 9, 4, 6, 10, 5, 7]

function digits(code: string): number[] {
  return code.split('').map(Number)
}

function weightedSum(values: number[], weights: number[]): number {
  return weights.reduce((total, weight, index) => total + weight * values[index]!, 0)
}

function isValidLegalEdrpou(code: string): boolean {
  const values = digits(code)
  const value = Number(code)
  const base = value < 30_000_000 || value > 60_000_000 ? [1, 2, 3, 4, 5, 6, 7] : [7, 1, 2, 3, 4, 5, 6]
  let remainder = weightedSum(values, base) % 11
  if (remainder === 10) remainder = (weightedSum(values, base.map(weight => weight + 2)) % 11) % 10
  return remainder === values[7]
}

function isValidRnokpp(code: string): boolean {
  const values = digits(code)
  return (weightedSum(values, RNOKPP_WEIGHTS) % 11) % 10 === values[9]
}

export function edrpouError(code: string): string | null {
  if (!code) return null
  if (/^\d{8}$/.test(code)) return isValidLegalEdrpou(code) ? null : 'Невірна контрольна сума ЄДРПОУ'
  if (/^\d{10}$/.test(code)) return isValidRnokpp(code) ? null : 'Невірна контрольна сума РНОКПП'
  return 'ЄДРПОУ має містити 8 або 10 цифр'
}

export function ipnError(code: string): string | null {
  if (!code) return null
  return /^\d{12}$/.test(code) ? null : 'ІПН платника ПДВ має містити 12 цифр'
}

export function ibanError(iban: string): string | null {
  if (!iban) return null
  const normalized = normalizeIban(iban)
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(normalized)) return 'Невірний формат IBAN'
  const rearranged = normalized.slice(4) + normalized.slice(0, 4)
  const numeric = rearranged.replace(/[A-Z]/g, letter => String(letter.charCodeAt(0) - 55))
  const remainder = numeric.split('').reduce((acc, digit) => (acc * 10 + Number(digit)) % 97, 0)
  return remainder === 1 ? null : 'Невірна контрольна сума IBAN'
}
