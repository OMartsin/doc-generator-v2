import { listJournal } from '../../utils/journal-repo'

export default defineEventHandler(event => {
  const { year } = getQuery<{ year?: string }>(event)
  return listJournal(Number(year) || new Date().getFullYear())
})
