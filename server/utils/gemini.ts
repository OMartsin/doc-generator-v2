import { GoogleGenAI, type GenerateContentResponse, type Part } from '@google/genai'
import type { RecognitionRequest, RecognitionResult, RecognitionUsage } from '#shared/types/recognition'
import { RECOGNITION_PROMPT } from './recognition-prompt'
import { recognitionSchema } from './recognition-schema'

function toParts(request: RecognitionRequest): Part[] {
  const parts: Part[] = []
  for (const file of request.files) {
    parts.push({ text: `--- Файл: ${file.name} ---` })
    for (const part of file.parts) {
      parts.push(part.kind === 'image'
        ? { inlineData: { mimeType: 'image/jpeg', data: part.data } }
        : { text: part.text })
    }
  }
  if (request.instruction.trim()) parts.push({ text: `--- Інструкція ---\n${request.instruction}` })
  return parts
}

function usageOf(response: GenerateContentResponse, model: string, durationMs: number): RecognitionUsage {
  const metadata = response.usageMetadata
  const inputTokens = metadata?.promptTokenCount ?? 0
  const totalTokens = metadata?.totalTokenCount ?? 0
  return {
    model: response.modelVersion ?? model,
    inputTokens,
    outputTokens: totalTokens - inputTokens,
    totalTokens,
    durationMs,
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
    rateDate: raw.rateDate ?? null,
    vehicle: raw.vehicle ?? null,
    driver: raw.driver ?? null,
    sources: raw.sources ?? [],
    alternatives: raw.alternatives ?? [],
  }
}

export async function recognize(request: RecognitionRequest): Promise<RecognitionResult> {
  const { geminiApiKey, geminiModel } = useRuntimeConfig()
  if (!geminiApiKey) throw createError({ statusCode: 500, message: 'NUXT_GEMINI_API_KEY не налаштовано' })

  const ai = new GoogleGenAI({ apiKey: geminiApiKey })
  const startedAt = Date.now()
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: [{ role: 'user', parts: toParts(request) }],
    config: {
      systemInstruction: RECOGNITION_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: recognitionSchema,
      temperature: 0,
    },
  })
  if (!response.text) throw createError({ statusCode: 502, message: 'Модель не повернула відповідь' })
  const usage = usageOf(response, geminiModel, Date.now() - startedAt)
  console.info('[recognize]', JSON.stringify(usage))
  return normalize(JSON.parse(response.text), usage)
}
