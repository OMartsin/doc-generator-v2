<script setup lang="ts">
import type { FieldAlternative } from '#shared/types/recognition'

const { draft, alternatives } = useDraft()

const COUNTERPARTY_FIELDS = Object.keys(draft.value.counterparty)
const BASIS_FIELDS = Object.keys(draft.value.basis)

const FIELD_LABELS: Record<string, string> = {
  fullName: 'Назва', shortName: 'Скорочена назва', edrpou: 'ЄДРПОУ', ipn: 'ІПН', address: 'Адреса',
  iban: 'IBAN', bank: 'Банк', phone: 'Телефон', signerPosition: 'Посада', signerName: 'Підписант',
  contractNumber: '№ договору', contractDate: 'Дата договору', orderNumber: '№ заявки', orderDate: 'Дата заявки',
  amount: 'Сума', vehicle: 'Автомобіль', driver: 'Водій', rateDate: 'Дата курсу',
}

const applicable = computed(() => alternatives.value.filter(item => item.field in FIELD_LABELS))

function apply(item: FieldAlternative): void {
  const target = draft.value
  if (COUNTERPARTY_FIELDS.includes(item.field)) Object.assign(target.counterparty, { [item.field]: item.value })
  else if (BASIS_FIELDS.includes(item.field)) Object.assign(target.basis, { [item.field]: item.value })
  else if (item.field === 'amount') target.payment.amount = Number(item.value)
  else if (item.field === 'rateDate') target.payment.rateDate = item.value
  else if (item.field === 'vehicle') target.trip.vehicle = item.value
  else if (item.field === 'driver') target.trip.driver = item.value
  alternatives.value = alternatives.value.filter(other => other !== item)
}
</script>

<template>
  <v-alert v-if="applicable.length" type="warning" variant="tonal" title="Документи різняться">
    <div v-for="(item, index) in applicable" :key="index" class="alternative">
      <span>{{ FIELD_LABELS[item.field] }}: «{{ item.value }}» (з: {{ item.source }})</span>
      <v-btn size="small" variant="text" color="warning" @click="apply(item)">Застосувати</v-btn>
    </div>
  </v-alert>
</template>

<style scoped>
.alternative {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
</style>
