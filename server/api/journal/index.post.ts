import type { JournalSaveRequest } from '#shared/types/journal'
import { findByNumber, saveEntry } from '../../utils/journal-repo'

export default defineEventHandler(async event => {
  const request = await readBody<JournalSaveRequest>(event)
  const number = request?.draft?.number
  const year = Number(request?.draft?.date?.slice(0, 4))
  if (!Number.isInteger(number) || number! <= 0 || !year) {
    throw createError({ statusCode: 400, message: 'Невірний номер або дата документа' })
  }

  const existing = await findByNumber(year, number!)
  if (existing && !request.overwrite) {
    setResponseStatus(event, 409)
    return { existing }
  }
  return saveEntry(year, request)
})
