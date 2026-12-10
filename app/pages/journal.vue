<script setup lang="ts">
import type { JournalSummary } from '#shared/types/journal'
import { formatDate } from '~/domain/dates'
import { formatAmount } from '~/domain/money/format'
import { errorMessage } from '~/utils/api'

const SET_TITLES = { 'rakhunok': 'Рахунок', 'rakhunok-akt': 'Рахунок + Акт', 'invoice': 'Інвойс' }

const journal = useJournal()
const { load } = useDraft()
const year = ref(new Date().getFullYear())
const years = Array.from({ length: 5 }, (_, index) => year.value - index)
const entries = ref<JournalSummary[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function refresh() {
  loading.value = true
  error.value = null
  try {
    entries.value = await journal.list(year.value)
  } catch (caught) {
    error.value = errorMessage(caught)
  } finally {
    loading.value = false
  }
}

async function open(entry: JournalSummary) {
  const full = await journal.get(entry.id)
  load(full.draft)
  await navigateTo('/')
}

async function remove(entry: JournalSummary) {
  if (!confirm(`Видалити № ${entry.number}/${entry.year} з Журналу?`)) return
  await journal.remove(entry.id)
  await refresh()
}

watch(year, refresh, { immediate: true })
</script>

<template>
  <div>
    <div class="page-title">
      <h1>Журнал</h1>
      <v-select v-model="year" :items="years" label="Рік" variant="outlined" density="compact" hide-details style="max-width: 140px" />
    </div>
    <div class="form-container">
      <v-alert v-if="error" type="error" density="compact" :text="error" />
      <v-progress-linear v-if="loading" indeterminate color="success" />
      <v-table class="form-section">
        <thead>
          <tr>
            <th>№</th>
            <th>Дата</th>
            <th>Документи</th>
            <th>Контрагент</th>
            <th class="text-right">Сума</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in entries" :key="entry.id">
            <td>{{ entry.number }}/{{ entry.year }}</td>
            <td>{{ formatDate(entry.documentDate) }}</td>
            <td>{{ SET_TITLES[entry.documentSet] }}</td>
            <td>{{ entry.counterpartyName }}</td>
            <td class="text-right">{{ formatAmount(entry.totalCents) }} {{ entry.currency }}</td>
            <td class="text-right">
              <v-btn size="small" variant="text" color="success" @click="open(entry)">Відкрити</v-btn>
              <v-btn size="small" variant="text" color="error" @click="remove(entry)">Видалити</v-btn>
            </td>
          </tr>
          <tr v-if="!entries.length && !loading">
            <td colspan="6" class="text-center">Документів за {{ year }} рік ще немає</td>
          </tr>
        </tbody>
      </v-table>
    </div>
  </div>
</template>
