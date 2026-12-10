import { passwordMatches, startSession } from '../../utils/session'

export default defineEventHandler(async event => {
  const { password } = await readBody<{ password?: string }>(event)
  if (!password || !passwordMatches(password)) {
    throw createError({ statusCode: 401, message: 'Невірний пароль' })
  }
  startSession(event)
  return { ok: true }
})
