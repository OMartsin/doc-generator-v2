import type { JournalSummary } from '#shared/types/journal'
import type { Ref } from 'vue'
import type { Calculation } from '~/domain/money/calculation'
import { documentsOf, downloadBlob, fileNameOf, renderDocument } from '~/domain/documents/render'
import { yearOf } from '~/domain/dates'
import { errorMessage } from '~/utils/api'

export function useGenerate(calculation: Ref<Calculation>) {
  const { draft, loadedFrom } = useDraft()
  const journal = useJournal()
  const busy = ref(false)
  const error = ref<string | null>(null)
  const conflict = ref<JournalSummary | null>(null)

  function isReopened(): boolean {
    const { date, number } = draft.value
    return loadedFrom.value?.year === yearOf(date) && loadedFrom.value.number === number
  }

  async function renderAll(): Promise<{ blob: Blob; name: string }[]> {
    const kinds = documentsOf(draft.value.documentSet)
    return Promise.all(kinds.map(async kind => ({
      blob: await renderDocument(kind, draft.value, calculation.value),
      name: fileNameOf(kind, draft.value),
    })))
  }

  async function generate(overwrite = isReopened()): Promise<void> {
    busy.value = true
    error.value = null
    conflict.value = null
    try {
      const documents = await renderAll()
      const outcome = await journal.save({
        draft: draft.value,
        totalCents: calculation.value.totalWithVat,
        currency: calculation.value.currency,
        overwrite,
      })
      if ('conflict' in outcome) {
        conflict.value = outcome.conflict
        return
      }
      loadedFrom.value = { year: outcome.saved.year, number: outcome.saved.number }
      for (const { blob, name } of documents) downloadBlob(blob, name)
    } catch (caught) {
      error.value = errorMessage(caught)
    } finally {
      busy.value = false
    }
  }

  return { generate, busy, error, conflict }
}
