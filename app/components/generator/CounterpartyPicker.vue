<script setup lang="ts">
import type { DirectoryCounterparty } from '#shared/types/journal'

const { draft } = useDraft()
const journal = useJournal()
const items = ref<DirectoryCounterparty[]>([])
const selected = ref<DirectoryCounterparty | null>(null)

onMounted(async () => {
  items.value = await journal.directory().catch(() => [])
})

watch(selected, entry => {
  if (!entry) return
  draft.value.counterparty = { ...entry.counterparty }
  nextTick(() => { selected.value = null })
})

function title(entry: DirectoryCounterparty): string {
  const { fullName, edrpou } = entry.counterparty
  return edrpou ? `${fullName} (${edrpou})` : fullName
}
</script>

<template>
  <v-autocomplete
    v-if="items.length"
    v-model="selected"
    :items="items"
    :item-title="title"
    return-object
    label="Обрати з довідника"
    prepend-inner-icon="mdi-magnify"
    variant="outlined"
    density="compact"
    hide-details
    clearable
  />
</template>
