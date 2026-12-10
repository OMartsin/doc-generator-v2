<script setup lang="ts">
import type { RoutePoint } from '#shared/types/draft'

defineProps<{ point: RoutePoint; label: string; suggestions?: string[] }>()

const { draft } = useDraft()
const isInvoice = computed(() => draft.value.documentSet === 'invoice')
</script>

<template>
  <div class="route-point">
    <v-combobox
      v-if="suggestions"
      v-model="point.uk"
      :items="suggestions"
      :label="label"
      placeholder="м/п Краковець"
      variant="outlined"
      hide-details
    />
    <v-text-field v-else v-model="point.uk" :label="label" placeholder="Місто, країна" variant="outlined" hide-details />
    <v-text-field
      v-if="isInvoice"
      v-model="point.en"
      :label="`${label} (EN)`"
      placeholder="City, country"
      variant="outlined"
      density="compact"
      hide-details
    />
  </div>
</template>

<style scoped>
.route-point {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}
</style>
