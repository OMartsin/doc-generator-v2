<script setup lang="ts">
import type { Calculation } from '~/domain/money/calculation'
import { formatAmount } from '~/domain/money/format'
import { BORDER_CROSSINGS, removeSplitPoint } from '~/domain/route'

defineProps<{ calculation: Calculation }>()

const { draft } = useDraft()
const trip = computed(() => draft.value.trip)
const lastPoint = computed(() => trip.value.route.length - 1)

function pointLabel(index: number): string {
  if (index === 0) return 'Звідки'
  if (index === lastPoint.value) return 'Куди'
  return 'Пункт поділу'
}

function legTitle(index: number): string {
  const name = (position: number) => trip.value.route[position]?.uk || '…'
  return `Ділянка ${index + 1}: ${name(index)} → ${name(index + 1)}`
}
</script>

<template>
  <div class="legs">
    <template v-for="(point, index) in trip.route" :key="index">
      <div class="leg-point">
        <RoutePointInput
          :point="point"
          :label="pointLabel(index)"
          :suggestions="index > 0 && index < lastPoint ? BORDER_CROSSINGS : undefined"
        />
        <v-btn
          v-if="index > 0 && index < lastPoint"
          icon="mdi-close"
          variant="text"
          size="small"
          title="Прибрати пункт поділу"
          @click="removeSplitPoint(trip, index)"
        />
      </div>
      <div v-if="index < lastPoint" class="leg">
        <span class="leg-title">{{ legTitle(index) }}</span>
        <v-text-field
          v-if="index < lastPoint - 1"
          v-model.number="trip.splitAmounts[index]"
          type="number"
          min="0"
          label="Сума ділянки"
          :suffix="calculation.currency"
          variant="outlined"
          density="compact"
          hide-details
          class="leg-amount"
        />
        <span v-else class="leg-remainder">
          решта: {{ formatAmount(calculation.legs[index]?.withVat ?? 0) }} {{ calculation.currency }}
        </span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.legs {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.leg-point {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

.leg {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  margin-left: 1rem;
  padding: 0.5rem 1rem;
  border-left: 3px solid rgb(var(--v-theme-success));
  background: var(--panel-background);
  border-radius: 0 6px 6px 0;
}

.leg-title {
  flex: 1 1 260px;
}

.leg-amount {
  max-width: 220px;
}

.leg-remainder {
  font-weight: 500;
}
</style>
