import type { RecognitionResult, RecognitionUsage } from '#shared/types/recognition'
import { yearOf } from '~/domain/dates'
import { applyRecognition } from '~/domain/recognition/apply-result'
import { assertPayloadFits, payloadSizeOf, prepareFiles } from '~/domain/recognition/prepare-files'
import { api, errorMessage } from '~/utils/api'

export interface RecognitionStats extends RecognitionUsage {
  payloadBytes: number
}

export function useRecognition() {
  const { draft, loadedFrom, sources, alternatives, rateDateUnconfirmed } = useDraft()
  const journal = useJournal()
  const lastStats = useState<RecognitionStats | null>('recognition-stats', () => null)
  const running = ref(false)
  const stage = ref('')
  const error = ref<string | null>(null)

  async function detachFromJournal(): Promise<void> {
    if (!loadedFrom.value) return
    loadedFrom.value = null
    draft.value.number = await journal.nextNumber(yearOf(draft.value.date)).catch(() => null)
  }

  async function run(files: File[], instruction: string): Promise<boolean> {
    running.value = true
    error.value = null
    try {
      stage.value = 'Підготовка файлів…'
      const prepared = await prepareFiles(files)
      stage.value = 'Розпізнавання…'
      const body = { instruction, files: prepared }
      const payloadBytes = payloadSizeOf(body)
      assertPayloadFits(payloadBytes)
      const result = await api<RecognitionResult>('/api/recognize', { method: 'POST', body })
      sources.value = applyRecognition(draft.value, result, Boolean(instruction.trim()))
      alternatives.value = result.alternatives
      rateDateUnconfirmed.value = !result.rateDate
      lastStats.value = { ...result.usage, payloadBytes }
      await detachFromJournal()
      return true
    } catch (caught) {
      error.value = errorMessage(caught)
      return false
    } finally {
      running.value = false
      stage.value = ''
    }
  }

  return { run, running, stage, error, lastStats }
}
