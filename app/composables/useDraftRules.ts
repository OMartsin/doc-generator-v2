import type { Draft } from '#shared/types/draft'
import type { Ref } from 'vue'
import { addDays, PAYMENT_TERM_DAYS } from '~/domain/dates'
import { defaultVatPercent, transportKindOf } from '~/domain/route'

export function useDraftRules(draft: Ref<Draft>) {
  function onEdit<T>(read: (value: Draft) => T, effect: (value: T, previous: T) => void): void {
    watch(() => [draft.value, read(draft.value)] as const, ([current, value], [previousDraft, previous]) => {
      if (current === previousDraft) effect(value, previous)
    })
  }

  onEdit(value => value.date, (date, previous) => {
    draft.value.paymentDeadline = addDays(date, PAYMENT_TERM_DAYS)
    if (draft.value.payment.rateDate === previous) draft.value.payment.rateDate = date
  })

  onEdit(value => value.trip.route.map(point => point.uk).join('|'), () => {
    draft.value.trip.kind = transportKindOf(draft.value.trip.route)
  })

  onEdit(value => value.trip.kind, kind => {
    draft.value.payment.vatPercent = defaultVatPercent(kind)
  })

  onEdit(value => value.trip.route.length, length => {
    const amounts = draft.value.trip.splitAmounts
    draft.value.trip.splitAmounts = Array.from({ length: Math.max(length - 2, 0) }, (_, index) => amounts[index] ?? null)
  })
}
