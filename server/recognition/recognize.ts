import type { RecognitionRequest, RecognitionResult, RecognitionUsage } from '#shared/types/recognition'
import { geminiHttpError, openRouterHttpError } from './errors'
import { askGemini } from './gemini'
import { askOpenRouter } from './openrouter'
import type { ModelReply } from './reply'

function modelList(primary: string, fallbacks: string): string[] {
  const models = [primary, ...fallbacks.split(',')].map(model => model.trim()).filter(Boolean)
  return [...new Set(models)]
}

async function askModels(request: RecognitionRequest): Promise<ModelReply> {
  const config = useRuntimeConfig()
  const { geminiApiKey, openrouterApiKey } = config
  if (!geminiApiKey && !openrouterApiKey) {
    throw createError({ statusCode: 500, message: 'Не налаштовано NUXT_GEMINI_API_KEY чи NUXT_OPENROUTER_API_KEY' })
  }
  if (geminiApiKey) {
    try {
      return await askGemini(request, geminiApiKey, modelList(config.geminiModel, config.geminiFallbackModels))
    } catch (error) {
      if (!openrouterApiKey) throw geminiHttpError(error)
      console.warn('[recognize] Gemini недоступний, звертаюся до OpenRouter')
    }
  }
  try {
    return await askOpenRouter(request, openrouterApiKey, config.openrouterModel)
  } catch (error) {
    throw openRouterHttpError(error)
  }
}

function normalize(raw: Partial<RecognitionResult>, usage: RecognitionUsage): RecognitionResult {
  return {
    usage,
    counterparty: raw.counterparty ?? {},
    basis: raw.basis ?? {},
    amount: raw.amount ?? null,
    currency: raw.currency ?? null,
    amountIncludesVat: raw.amountIncludesVat ?? null,
    route: raw.route ?? [],
    splitAmounts: raw.splitAmounts ?? [],
    splitCurrency: raw.splitCurrency ?? null,
    rateDate: raw.rateDate ?? null,
    vehicle: raw.vehicle ?? null,
    driver: raw.driver ?? null,
    sources: raw.sources ?? [],
    alternatives: raw.alternatives ?? [],
  }
}

export async function recognize(request: RecognitionRequest): Promise<RecognitionResult> {
  const startedAt = Date.now()
  const reply = await askModels(request)
  const usage = { ...reply.usage, durationMs: Date.now() - startedAt }
  console.info('[recognize]', JSON.stringify(usage))
  return normalize(JSON.parse(reply.text), usage)
}
