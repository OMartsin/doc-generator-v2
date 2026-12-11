import type { Basis, Counterparty, Currency, RoutePoint } from './draft'

export type RecognitionPart =
  | { kind: 'image'; data: string }
  | { kind: 'text'; text: string }

export interface RecognitionFile {
  name: string
  parts: RecognitionPart[]
}

export interface RecognitionRequest {
  instruction: string
  files: RecognitionFile[]
}

export type RecognizedField =
  | keyof Counterparty
  | keyof Basis
  | 'amount'
  | 'currency'
  | 'route'
  | 'splitAmounts'
  | 'rateDate'
  | 'vehicle'
  | 'driver'

export interface FieldSource {
  field: RecognizedField
  source: string
}

export interface FieldAlternative {
  field: RecognizedField
  value: string
  source: string
}

export interface RecognitionUsage {
  model: string
  inputTokens: number
  outputTokens: number
  totalTokens: number
  durationMs: number
}

export interface RecognitionResult {
  counterparty: Partial<Counterparty>
  basis: Partial<Basis>
  amount: number | null
  currency: Currency | null
  amountIncludesVat: boolean | null
  route: RoutePoint[]
  splitAmounts: number[]
  splitCurrency: Currency | null
  rateDate: string | null
  vehicle: string | null
  driver: string | null
  sources: FieldSource[]
  alternatives: FieldAlternative[]
  usage: RecognitionUsage
}
