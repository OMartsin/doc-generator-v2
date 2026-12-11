<script setup lang="ts">
import type { DocumentSet } from '#shared/types/draft'
import { yearOf } from '~/domain/dates'

const { draft } = useDraft()

const documentSets: { value: DocumentSet; title: string }[] = [
  { value: 'rakhunok-akt', title: 'Рахунок + Акт' },
  { value: 'rakhunok', title: 'Рахунок' },
  { value: 'invoice', title: 'Інвойс (EN)' },
]
</script>

<template>
  <section class="form-section">
    <h3>Загальна інформація</h3>
    <v-btn-toggle v-model="draft.documentSet" mandatory color="success" variant="outlined" divided>
      <v-btn v-for="set in documentSets" :key="set.value" :value="set.value">{{ set.title }}</v-btn>
    </v-btn-toggle>
    <div class="form-row">
      <DateField v-model="draft.date" label="Дата документа" hide-details />
      <v-text-field
        v-model.number="draft.number"
        type="number"
        min="1"
        label="Номер"
        :suffix="`/${yearOf(draft.date)}`"
        variant="outlined"
        hide-details
      />
      <DateField v-model="draft.paymentDeadline" label="Оплатити до" hide-details />
    </div>
  </section>
</template>
