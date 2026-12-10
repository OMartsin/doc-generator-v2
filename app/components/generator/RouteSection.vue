<script setup lang="ts">
import type { Calculation } from '~/domain/money/calculation'
import type { TransportKind } from '#shared/types/draft'
import { DRIVERS, VEHICLES } from '#shared/carrier'
import { isSplit, splitRoute, unsplitRoute } from '~/domain/route'

defineProps<{ calculation: Calculation }>()

const { draft, sourceHint } = useDraft()
const trip = computed(() => draft.value.trip)
const split = computed(() => isSplit(trip.value.route))
const isInvoice = computed(() => draft.value.documentSet === 'invoice')
const routeSource = computed(() => sourceHint('route') ?? sourceHint('splitAmounts'))

const kinds: { value: TransportKind; title: string }[] = [
  { value: 'international', title: 'Міжнародне' },
  { value: 'domestic', title: 'Внутрішнє' },
]
</script>

<template>
  <section class="form-section">
    <h3>Маршрут і перевезення</h3>
    <p v-if="routeSource" class="text-caption">{{ routeSource }}</p>

    <RouteLegs v-if="split" :calculation="calculation" />
    <div v-else class="form-row">
      <RoutePointInput :point="trip.route[0]!" label="Звідки" />
      <RoutePointInput :point="trip.route[1]!" label="Куди" />
    </div>

    <div class="route-actions">
      <v-btn variant="text" color="success" prepend-icon="mdi-call-split" @click="splitRoute(trip)">
        {{ split ? 'Додати ще пункт поділу' : 'Розділити маршрут на ділянки' }}
      </v-btn>
      <v-btn v-if="split" variant="text" prepend-icon="mdi-call-merge" @click="unsplitRoute(trip)">
        Скасувати поділ
      </v-btn>
    </div>

    <div class="form-row">
      <v-combobox v-model="trip.vehicle" :items="VEHICLES" label="Автомобіль" variant="outlined" :hint="sourceHint('vehicle')" persistent-hint />
      <v-combobox v-model="trip.driver" :items="DRIVERS" label="Водій" variant="outlined" :hint="sourceHint('driver')" persistent-hint />
      <v-select v-if="!isInvoice" v-model="trip.kind" :items="kinds" label="Вид перевезення" variant="outlined" />
    </div>
  </section>
</template>

<style scoped>
.route-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: -0.5rem;
}
</style>
