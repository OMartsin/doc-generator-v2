import type { RecognitionRequest } from '#shared/types/recognition'
import { recognize } from '../recognition/recognize'

export default defineEventHandler(async event => {
  const body = await readBody<RecognitionRequest>(event)
  const hasFiles = Array.isArray(body?.files) && body.files.length > 0
  const hasInstruction = Boolean(body?.instruction?.trim())
  if (!hasFiles && !hasInstruction) {
    throw createError({ statusCode: 400, message: 'Додайте файли або Інструкцію' })
  }
  return recognize({ instruction: body.instruction ?? '', files: body.files ?? [] })
})
