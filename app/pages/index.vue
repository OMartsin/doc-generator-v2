<script setup lang="ts">
import { yearOf } from '~/domain/dates'
import { draftProblems } from '~/domain/draft'

const { draft, loadedFrom, reset } = useDraft()
useDraftRules(draft)
const { calculation, conversionNeeded, ratesError, ratesLoading } = useCalculation(draft)
const { generate, busy, error, conflict } = useGenerate(calculation)
const journal = useJournal()
const recognitionOpen = ref(false)

async function assignNextNumber() {
  const year = yearOf(draft.value.date)
  const number = await journal.nextNumber(year).catch(() => draft.value.number)
  if (yearOf(draft.value.date) === year) draft.value.number = number
}

watch(() => [draft.value, yearOf(draft.value.date)] as const, ([current, year], [previous, previousYear]) => {
  if (current === previous && year !== previousYear) assignNextNumber()
})

async function startNew() {
  reset()
  await assignNextNumber()
}

onMounted(() => {
  if (draft.value.number === null) assignNextNumber()
})

const problems = computed(() => [...draftProblems(draft.value), ...calculation.value.errors])
</script>

<template>
  <div>
    <div class="page-title">
      <h1>Генерація документів</h1>
      <v-btn color="success" variant="flat" prepend-icon="mdi-text-recognition" @click="recognitionOpen = true">
        Розпізнати документи
      </v-btn>
      <v-btn variant="outlined" @click="startNew">Новий документ</v-btn>
      <v-chip v-if="loadedFrom" color="info" variant="tonal">
        Відкрито з Журналу: № {{ loadedFrom.number }}/{{ loadedFrom.year }}
      </v-chip>
      <RecognitionStatsChip />
    </div>

    <form class="form-container" @submit.prevent="generate()">
      <AlternativesAlert />
      <GeneralSection />
      <CounterpartySection />
      <BasisSection />
      <PaymentSection
        :calculation="calculation"
        :conversion-needed="conversionNeeded"
        :rates-error="ratesError"
        :rates-loading="ratesLoading"
      />
      <RouteSection :calculation="calculation" />

      <v-alert v-if="problems.length" type="info" variant="tonal" density="compact">
        <div v-for="problem in problems" :key="problem">{{ problem }}</div>
      </v-alert>
      <v-alert v-if="error" type="error" density="compact" :text="error" />
      <v-btn type="submit" color="success" size="large" block :loading="busy" :disabled="problems.length > 0">
        Згенерувати
      </v-btn>
    </form>

    <RecognitionDialog v-model="recognitionOpen" />
    <OverwriteDialog v-model="conflict" @confirm="generate(true)" />
  </div>
</template>
