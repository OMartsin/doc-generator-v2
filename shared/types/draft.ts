export type Currency = 'UAH' | 'EUR' | 'USD'

export type DocumentSet = 'rakhunok' | 'rakhunok-akt' | 'invoice'

export type DocumentKind = 'rakhunok' | 'akt' | 'invoice'

export type CounterpartyRole = 'customer' | 'forwarder'

export type TransportKind = 'international' | 'domestic'

export interface Counterparty {
  role: CounterpartyRole
  fullName: string
  shortName: string
  edrpou: string
  ipn: string
  address: string
  iban: string
  bank: string
  phone: string
  signerPosition: string
  signerName: string
}

export interface RoutePoint {
  uk: string
  en: string
}

export interface Trip {
  kind: TransportKind
  vehicle: string
  driver: string
  route: RoutePoint[]
  splitAmounts: (number | null)[]
}

export interface Payment {
  amount: number | null
  currency: Currency
  includesVat: boolean
  vatPercent: number
  rateDate: string
}

export interface Basis {
  combined: boolean
  contractNumber: string
  contractDate: string
  orderNumber: string
  orderDate: string
}

export interface Draft {
  number: number | null
  date: string
  paymentDeadline: string
  documentSet: DocumentSet
  counterparty: Counterparty
  trip: Trip
  payment: Payment
  basis: Basis
}
