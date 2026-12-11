import { geminiStatusOf } from './gemini'

interface FetchFailure extends Error {
  statusCode?: number
  data?: unknown
}

const GEMINI_MESSAGES: Record<number, string> = {
  400: 'Gemini відхилив запит. Перевірте файли або спробуйте менше сторінок',
  403: 'Ключ Gemini недійсний або не має доступу до моделі',
  404: 'Модель Gemini не знайдено. Перевірте NUXT_GEMINI_MODEL',
  429: 'Вичерпано ліміт запитів Gemini. Спробуйте за хвилину',
  503: 'Gemini зараз перевантажений. Спробуйте ще раз за хвилину',
}

const OPENROUTER_MESSAGES: Record<number, string> = {
  401: 'Ключ OpenRouter недійсний',
  402: 'На OpenRouter закінчились кошти',
  429: 'Вичерпано ліміт запитів OpenRouter. Спробуйте за хвилину',
}

function isFetchFailure(error: unknown): error is FetchFailure {
  return error instanceof Error && error.name === 'FetchError'
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function geminiHttpError(error: unknown): Error {
  const status = geminiStatusOf(error)
  if (status === null) return error instanceof Error ? error : new Error(describe(error))
  console.error('[recognize] Gemini', status, describe(error))
  const message = GEMINI_MESSAGES[status] ?? `Помилка Gemini (${status}). Спробуйте ще раз`
  return createError({ statusCode: status === 429 || status >= 500 ? 503 : 502, message })
}

export function openRouterHttpError(error: unknown): Error {
  if (!isFetchFailure(error)) return error instanceof Error ? error : new Error(describe(error))
  const status = error.statusCode ?? 502
  console.error('[recognize] OpenRouter', status, JSON.stringify(error.data ?? error.message))
  const reason = OPENROUTER_MESSAGES[status] ?? `помилка ${status}`
  return createError({ statusCode: 503, message: `Gemini недоступний, а запасний OpenRouter теж не відповів: ${reason}` })
}
