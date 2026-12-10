<script setup lang="ts">
import { toIso } from '~/domain/dates'

const model = defineModel<string>({ required: true })

function update(value: unknown): void {
  model.value = value instanceof Date && !Number.isNaN(value.getTime()) ? toIso(value) : ''
}
</script>

<template>
  <v-date-input
    :model-value="model || null"
    input-format="dd.mm.yyyy"
    prepend-icon=""
    prepend-inner-icon="$calendar"
    variant="outlined"
    @update:model-value="update"
  />
</template>
