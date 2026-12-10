import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

const COOKIE_NAME = 'session'
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

function sign(payload: string): string {
  const secret = useRuntimeConfig().authSessionSecret
  if (!secret) throw createError({ statusCode: 500, message: 'NUXT_AUTH_SESSION_SECRET не налаштовано' })
  return createHmac('sha256', secret).update(payload).digest('hex')
}

export function passwordMatches(password: string): boolean {
  const expected = useRuntimeConfig().authPasswordHash.toLowerCase()
  const actual = createHash('sha256').update(password).digest('hex')
  return Boolean(expected) && safeEqual(actual, expected)
}

export function startSession(event: H3Event): void {
  const expiresAt = String(Date.now() + MAX_AGE_SECONDS * 1000)
  setCookie(event, COOKIE_NAME, `${expiresAt}.${sign(expiresAt)}`, {
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  })
}

export function hasValidSession(event: H3Event): boolean {
  const [expiresAt, signature] = (getCookie(event, COOKIE_NAME) ?? '').split('.')
  if (!expiresAt || !signature) return false
  return Number(expiresAt) > Date.now() && safeEqual(signature, sign(expiresAt))
}

export function endSession(event: H3Event): void {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}
