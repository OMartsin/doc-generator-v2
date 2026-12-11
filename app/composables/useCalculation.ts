import type { Draft } from '#shared/types/draft'
import type { Ref } from 'vue'
import { calculate } from '~/domain/money/calculation'
import { documentCurrency, needsConversion, type Rates } from '~/domain/money/currency'
import { api, errorMessage } from '~/utils/api'

export function useCalculation(draft: Ref<Draft>) {
  const rates = ref<Rates | null>(null)
  const ratesError = ref<string | null>(null)
  const ratesLoading = ref(false)

  const conversionNeeded = computed(() =>
    needsConversion(draft.value.payment.currency, documentCurrency(draft.value.documentSet)))

  let latestRequest = 0

  async function loadRates(date: string): Promise<void> {
    const request = ++latestRequest
    rates.value = null
    ratesError.value = null
    ratesLoading.value = false
    if (!conversionNeeded.value || !date) return
    ratesLoading.value = true
    try {
      const loaded = await api<Rates>('/api/rates', { query: { date } })
      if (request === latestRequest) rates.value = loaded
    } catch (error) {
      if (request === latestRequest) ratesError.value = errorMessage(error)
    } finally {
      if (request === latestRequest) ratesLoading.value = false
    }
  }

  watch([() => draft.value.payment.rateDate, conversionNeeded], ([date]) => loadRates(date), { immediate: true })

  const calculation = computed(() => calculate(draft.value, rates.value))

  return { calculation, conversionNeeded, ratesError, ratesLoading }
}
