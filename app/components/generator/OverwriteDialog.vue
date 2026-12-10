<script setup lang="ts">
import type { JournalSummary } from '#shared/types/journal'
import { formatDate } from '~/domain/dates'

const existing = defineModel<JournalSummary | null>({ required: true })
const emit = defineEmits<{ confirm: [] }>()

function confirm() {
  existing.value = null
  emit('confirm')
}
</script>

<template>
  <v-dialog :model-value="Boolean(existing)" max-width="480" @update:model-value="existing = null">
    <v-card v-if="existing" title="Номер уже зайнятий">
      <v-card-text>
        № {{ existing.number }}/{{ existing.year }} уже є в Журналі:
        {{ existing.counterpartyName }}, {{ formatDate(existing.documentDate) }}. Перезаписати?
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="existing = null">Скасувати</v-btn>
        <v-btn color="warning" variant="flat" @click="confirm">Перезаписати</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
