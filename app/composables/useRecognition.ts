import type { RecognitionResult, RecognitionUsage } from '#shared/types/recognition'
import { applyRecognition } from '~/domain/recognition/apply-result'
import { prepareFiles } from '~/domain/recognition/prepare-files'
import { api, errorMessage } from '~/utils/api'

export interface RecognitionStats extends RecognitionUsage {
  payloadBytes: number
}

export function useRecognition() {
  const { draft, sources, alternatives, rateDateUnconfirmed } = useDraft()
  const lastStats = useState<RecognitionStats | null>('recognition-stats', () => null)
  const running = ref(false)
  const stage = ref('')
  const error = ref<string | null>(null)

  async function run(files: File[], instruction: string): Promise<boolean> {
    running.value = true
    error.value = null
    try {
      stage.value = 'Підготовка файлів…'
      const prepared = await prepareFiles(files)
      stage.value = 'Розпізнавання…'
      const body = { instruction, files: prepared }
      const result = await api<RecognitionResult>('/api/recognize', { method: 'POST', body })
      sources.value = applyRecognition(draft.value, result, Boolean(instruction.trim()))
      alternatives.value = result.alternatives
      rateDateUnconfirmed.value = !result.rateDate
      lastStats.value = { ...result.usage, payloadBytes: new Blob([JSON.stringify(body)]).size }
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
