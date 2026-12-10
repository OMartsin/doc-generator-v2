import { hasValidSession } from '../utils/session'

const PUBLIC_ROUTES = ['/api/auth/login']

export default defineEventHandler(event => {
  const path = getRequestURL(event).pathname
  if (!path.startsWith('/api/') || PUBLIC_ROUTES.includes(path)) return
  if (!hasValidSession(event)) throw createError({ statusCode: 401, message: 'Потрібен вхід' })
})
