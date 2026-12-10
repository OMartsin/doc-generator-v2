import type { DirectoryCounterparty, JournalConflict, JournalEntry, JournalSaveRequest, JournalSummary } from '#shared/types/journal'
import { api } from '~/utils/api'

export type SaveOutcome = { saved: JournalSummary } | { conflict: JournalSummary }

export function useJournal() {
  function list(year: number): Promise<JournalSummary[]> {
    return api<JournalSummary[]>('/api/journal', { query: { year } })
  }

  function get(id: number): Promise<JournalEntry> {
    return api<JournalEntry>(`/api/journal/${id}`)
  }

  function remove(id: number): Promise<unknown> {
    return api(`/api/journal/${id}`, { method: 'DELETE' })
  }

  async function nextNumber(year: number): Promise<number> {
    const { number } = await api<{ number: number }>('/api/journal/next-number', { query: { year } })
    return number
  }

  function directory(): Promise<DirectoryCounterparty[]> {
    return api<DirectoryCounterparty[]>('/api/counterparties')
  }

  async function save(request: JournalSaveRequest): Promise<SaveOutcome> {
    const response = await api.raw<JournalSummary | JournalConflict>('/api/journal', {
      method: 'POST',
      body: request,
      ignoreResponseError: true,
    })
    if (response.status === 409) return { conflict: (response._data as JournalConflict).existing }
    if (!response.ok) throw new Error((response._data as { message?: string })?.message || 'Не вдалося зберегти в Журнал')
    return { saved: response._data as JournalSummary }
  }

  return { list, get, remove, nextNumber, directory, save }
}
