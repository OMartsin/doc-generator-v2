import { deleteEntry } from '../../utils/journal-repo'

export default defineEventHandler(async event => {
  await deleteEntry(Number(getRouterParam(event, 'id')))
  return { ok: true }
})
