export type Cents = number

export function toCents(amount: number): Cents {
  return Math.round(amount * 100)
}

export function sum(values: Cents[]): Cents {
  return values.reduce((total, value) => total + value, 0)
}

export function withoutVat(total: Cents, vatPercent: number): Cents {
  return Math.round(total / (1 + vatPercent / 100))
}

export function addVat(amount: Cents, vatPercent: number): Cents {
  return Math.round(amount * (1 + vatPercent / 100))
}
