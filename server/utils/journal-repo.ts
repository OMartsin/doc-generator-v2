import type { DirectoryCounterparty, JournalEntry, JournalSaveRequest, JournalSummary } from '#shared/types/journal'
import type { Counterparty } from '#shared/types/draft'
import { directoryKey } from '#shared/utils/directory-key'
import { useDb } from './db'

type Row = Record<string, any>

function toSummary(row: Row): JournalSummary {
  return {
    id: row.id,
    year: row.year,
    number: row.number,
    documentDate: row.document_date,
    documentSet: row.document_set,
    counterpartyName: row.counterparty_name,
    totalCents: Number(row.total_cents),
    currency: row.currency,
    updatedAt: row.updated_at,
  }
}

const SUMMARY_COLUMNS = `id, year, number, document_date::text AS document_date, document_set,
  counterparty_name, total_cents::float8 AS total_cents, currency, updated_at::text AS updated_at`

export async function listJournal(year: number): Promise<JournalSummary[]> {
  const rows = await useDb().query(`SELECT ${SUMMARY_COLUMNS} FROM journal WHERE year = $1 ORDER BY number DESC`, [year])
  return rows.map(toSummary)
}

export async function findEntry(id: number): Promise<JournalEntry | null> {
  const [row] = await useDb().query(`SELECT ${SUMMARY_COLUMNS}, draft FROM journal WHERE id = $1`, [id])
  return row ? { ...toSummary(row), draft: row.draft } : null
}

export async function findByNumber(year: number, number: number): Promise<JournalSummary | null> {
  const [row] = await useDb().query(`SELECT ${SUMMARY_COLUMNS} FROM journal WHERE year = $1 AND number = $2`, [year, number])
  return row ? toSummary(row) : null
}

export async function saveEntry(year: number, request: JournalSaveRequest): Promise<JournalSummary> {
  const { draft } = request
  const [row] = await useDb().query(
    `INSERT INTO journal (year, number, document_date, document_set, counterparty_key, counterparty_name, total_cents, currency, draft)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (year, number) DO UPDATE SET
       document_date = EXCLUDED.document_date, document_set = EXCLUDED.document_set,
       counterparty_key = EXCLUDED.counterparty_key, counterparty_name = EXCLUDED.counterparty_name,
       total_cents = EXCLUDED.total_cents, currency = EXCLUDED.currency, draft = EXCLUDED.draft, updated_at = now()
     RETURNING ${SUMMARY_COLUMNS}`,
    [
      year, draft.number, draft.date, draft.documentSet, directoryKey(draft.counterparty),
      draft.counterparty.shortName || draft.counterparty.fullName, request.totalCents, request.currency, JSON.stringify(draft),
    ],
  )
  return toSummary(row!)
}

export async function deleteEntry(id: number): Promise<void> {
  await useDb().query('DELETE FROM journal WHERE id = $1', [id])
}

export async function nextNumber(year: number): Promise<number> {
  const [row] = await useDb().query('SELECT COALESCE(MAX(number), 0) + 1 AS next FROM journal WHERE year = $1', [year])
  return Number(row!.next)
}

export async function listDirectory(): Promise<DirectoryCounterparty[]> {
  const rows = await useDb().query(
    `SELECT DISTINCT ON (counterparty_key) counterparty_key, draft->'counterparty' AS counterparty
     FROM journal ORDER BY counterparty_key, updated_at DESC`,
  )
  return rows.map(row => ({ key: row.counterparty_key, counterparty: row.counterparty as Counterparty }))
}
