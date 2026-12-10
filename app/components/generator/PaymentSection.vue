<script setup lang="ts">
import type { Calculation } from '~/domain/money/calculation'
import { CURRENCIES } from '~/domain/money/currency'
import { formatAmount } from '~/domain/money/format'
import { formatDate } from '~/domain/dates'

defineProps<{
  calculation: Calculation
  conversionNeeded: boolean
  ratesError: string | null
  ratesLoading: boolean
}>()

const { draft, rateDateUnconfirmed, sourceHint } = useDraft()
const payment = computed(() => draft.value.payment)
</script>

<template>
  <section class="form-section">
    <h3>Оплата</h3>
    <div class="form-row">
      <v-text-field
        v-model.number="payment.amount"
        type="number"
        min="0"
        label="Загальна сума"
        variant="outlined"
        :hint="sourceHint('amount')"
        persistent-hint
      />
      <v-select v-model="payment.currency" :items="CURRENCIES" label="Валюта заявки" variant="outlined" :hint="sourceHint('currency')" persistent-hint />
      <v-text-field v-model.number="payment.vatPercent" type="number" min="0" max="100" suffix="%" label="ПДВ" variant="outlined" />
    </div>
    <v-checkbox v-model="payment.includesVat" label="Сума вже включає ПДВ" color="success" density="compact" hide-details />
    <v-alert
      v-if="conversionNeeded && rateDateUnconfirmed"
      type="warning"
      variant="tonal"
      density="compact"
      closable
      class="mt-3"
      :text="`Дату курсу не вказано в Інструкції, зараз стоїть ${formatDate(payment.rateDate)}. Перевірте її перед генерацією.`"
      @click:close="rateDateUnconfirmed = false"
    />
    <div v-if="conversionNeeded" class="form-row">
      <DateField
        v-model="payment.rateDate"
        label="Дата курсу НБУ"
        :loading="ratesLoading"
        :error="Boolean(ratesError)"
        :hint="sourceHint('rateDate')"
        persistent-hint
        @update:model-value="rateDateUnconfirmed = false"
      />
    </div>
    <v-alert v-if="conversionNeeded && ratesError" type="error" variant="tonal" density="compact" class="mb-3" :text="ratesError" />
    <div class="calculation-results">
      <p v-if="calculation.rate">
        Курс НБУ на {{ formatDate(payment.rateDate) }}: 1 {{ payment.currency }} = {{ calculation.rate.toFixed(4) }} {{ calculation.currency }}
      </p>
      <p>Сума без ПДВ: {{ formatAmount(calculation.totalWithoutVat) }} {{ calculation.currency }}</p>
      <p>ПДВ: {{ formatAmount(calculation.totalVat) }} {{ calculation.currency }}</p>
      <p>Сума з ПДВ: {{ formatAmount(calculation.totalWithVat) }} {{ calculation.currency }}</p>
    </div>
  </section>
</template>
