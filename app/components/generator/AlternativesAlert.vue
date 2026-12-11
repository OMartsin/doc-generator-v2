<script setup lang="ts">
import type { FieldAlternative } from '#shared/types/recognition'
import { ALTERNATIVE_LABELS, alternativeUpdate, type DraftUpdate } from '~/domain/recognition/alternatives'

const { draft, alternatives, sources, rateDateUnconfirmed } = useDraft()

const applicable = computed(() => alternatives.value
  .map(item => ({ item, update: alternativeUpdate(item) }))
  .filter((entry): entry is { item: FieldAlternative; update: DraftUpdate } => entry.update !== null))

function apply(item: FieldAlternative, update: DraftUpdate): void {
  update(draft.value)
  sources.value = { ...sources.value, [item.field]: item.source }
  if (item.field === 'rateDate') rateDateUnconfirmed.value = false
  alternatives.value = alternatives.value.filter(other => other !== item)
}
</script>

<template>
  <v-alert v-if="applicable.length" type="warning" variant="tonal" title="Документи різняться">
    <div v-for="({ item, update }, index) in applicable" :key="index" class="alternative">
      <span>{{ ALTERNATIVE_LABELS[item.field] }}: «{{ item.value }}» (з: {{ item.source }})</span>
      <v-btn size="small" variant="text" color="warning" @click="apply(item, update)">Застосувати</v-btn>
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
