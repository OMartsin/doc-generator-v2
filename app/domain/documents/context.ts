import type { DocumentKind, Draft } from '#shared/types/draft'
import type { Calculation } from '../money/calculation'
import { ROLE_LABELS, mfoFromIban, normalizeSignerPosition } from '../counterparty'
import { actDateParts, formatDate } from '../dates'
import { documentNumber } from '../draft'
import { formatAmount } from '../money/format'
import { capitalize } from '../text'
import { amountInWordsEn, amountInWordsUk } from '../words/amount-words'
import { aktBasis, invoiceLegDescription, legDescription, rakhunokBasis, subjectOf } from './descriptions'

type TemplateData = Record<string, unknown>

function commonContext(draft: Draft, calc: Calculation): TemplateData {
  const cp = draft.counterparty
  const role = ROLE_LABELS[cp.role]
  return {
    number: documentNumber(draft),
    date: formatDate(draft.date),
    paymentDeadline: formatDate(draft.paymentDeadline),
    roleLabel: role.uk,
    roleEn: role.en,
    roleUpper: role.uk.toUpperCase(),
    cpFullName: cp.fullName,
    cpShortName: cp.shortName || cp.fullName,
    cpAddress: cp.address,
    cpEdrpou: cp.edrpou,
    cpIpn: cp.ipn,
    hasIpn: Boolean(cp.ipn),
    cpIban: cp.iban,
    cpBank: cp.bank,
    cpMfo: mfoFromIban(cp.iban),
    cpPhone: cp.phone,
    hasPhone: Boolean(cp.phone),
    cpSignerPosition: normalizeSignerPosition(cp.signerPosition),
    cpSignerName: cp.signerName,
    totalWithVat: formatAmount(calc.totalWithVat),
    totalWithoutVat: formatAmount(calc.totalWithoutVat),
    totalVat: formatAmount(calc.totalVat),
    wordsWithVat: amountInWordsUk(calc.totalWithVat, calc.currency),
    wordsWithoutVat: amountInWordsUk(calc.totalWithoutVat, calc.currency),
    wordsVat: amountInWordsUk(calc.totalVat, calc.currency),
  }
}

function rakhunokContext(draft: Draft, calc: Calculation): TemplateData {
  const basis = rakhunokBasis(draft.basis)
  return {
    subject: subjectOf(draft.trip.kind),
    basis,
    hasBasis: Boolean(basis),
    legs: calc.legs.map((leg, index) => ({
      index: index + 1,
      description: legDescription('rakhunok', draft, leg),
      amount: formatAmount(leg.withoutVat),
    })),
  }
}

function aktContext(draft: Draft, calc: Calculation): TemplateData {
  const { day, month, year } = actDateParts(draft.date)
  return {
    actDay: day,
    actMonth: month,
    actYear: year,
    actBasis: aktBasis(draft.basis),
    legs: calc.legs.map((leg, index) => ({
      index: index + 1,
      description: legDescription('akt', draft, leg),
      amount: formatAmount(leg.withoutVat),
    })),
  }
}

function invoiceContext(calc: Calculation): TemplateData {
  return {
    wordsEn: amountInWordsEn(calc.totalWithVat, calc.currency),
    wordsWithVatCapitalized: capitalize(amountInWordsUk(calc.totalWithVat, calc.currency)),
    legs: calc.legs.map((leg, index) => {
      const description = invoiceLegDescription(leg)
      return {
        index: index + 1,
        description: description.uk,
        descriptionEn: description.en,
        amount: formatAmount(leg.withVat),
      }
    }),
  }
}

export function buildContext(kind: DocumentKind, draft: Draft, calc: Calculation): TemplateData {
  const specific = {
    rakhunok: () => rakhunokContext(draft, calc),
    akt: () => aktContext(draft, calc),
    invoice: () => invoiceContext(calc),
  }[kind]()
  return { ...commonContext(draft, calc), ...specific }
}
