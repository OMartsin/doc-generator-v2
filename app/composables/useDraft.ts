import type { Draft } from '#shared/types/draft'
import type { FieldAlternative, RecognizedField } from '#shared/types/recognition'
import type { SourceMap } from '~/domain/recognition/apply-result'
import { yearOf } from '~/domain/dates'
import { createDraft, emptyBasis } from '~/domain/draft'

export interface LoadedNumber {
  year: number
  number: number
}

export function useDraft() {
  const draft = useState<Draft>('draft', createDraft)
  const loadedFrom = useState<LoadedNumber | null>('draft-loaded-from', () => null)
  const sources = useState<SourceMap>('draft-sources', () => ({}))
  const alternatives = useState<FieldAlternative[]>('draft-alternatives', () => [])
  const rateDateUnconfirmed = useState('draft-rate-date-unconfirmed', () => false)

  function sourceHint(field: RecognizedField): string | undefined {
    const source = sources.value[field]
    return source ? `з: ${source}` : undefined
  }

  function reset(): void {
    draft.value = createDraft()
    loadedFrom.value = null
    sources.value = {}
    alternatives.value = []
    rateDateUnconfirmed.value = false
  }

  function load(saved: Draft): void {
    reset()
    draft.value = { ...saved, basis: { ...emptyBasis(), ...saved.basis } }
    loadedFrom.value = { year: yearOf(saved.date), number: saved.number! }
  }

  return { draft, loadedFrom, sources, alternatives, rateDateUnconfirmed, sourceHint, reset, load }
}
