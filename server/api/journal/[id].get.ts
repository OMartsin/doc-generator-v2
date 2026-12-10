import { findEntry } from '../../utils/journal-repo'

export default defineEventHandler(async event => {
  const entry = await findEntry(Number(getRouterParam(event, 'id')))
  if (!entry) throw createError({ statusCode: 404, message: 'Документ не знайдено' })
  return entry
})
