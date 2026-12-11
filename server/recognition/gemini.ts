import { ApiError, GoogleGenAI, type GenerateContentResponse, type Part } from '@google/genai'
import type { RecognitionRequest } from '#shared/types/recognition'
import { RECOGNITION_PROMPT } from './prompt'
import { promptParts, type ModelReply } from './reply'
import { recognitionSchema } from './schema'

const RETRY_DELAY_MS = 2000
const OVERLOAD_STATUSES = new Set([429, 500, 503, 504])
const NOT_FOUND = 404

export function geminiStatusOf(error: unknown): number | null {
  return error instanceof ApiError ? error.status : null
}

function toParts(request: RecognitionRequest): Part[] {
  return promptParts(request).map(part => part.kind === 'image'
    ? { inlineData: { mimeType: 'image/jpeg', data: part.data } }
    : { text: part.text })
}

function replyOf(response: GenerateContentResponse, model: string): ModelReply {
  if (!response.text) throw createError({ statusCode: 502, message: 'Модель не повернула відповідь' })
  const inputTokens = response.usageMetadata?.promptTokenCount ?? 0
  const totalTokens = response.usageMetadata?.totalTokenCount ?? 0
  return {
    text: response.text,
    usage: { model: response.modelVersion ?? model, inputTokens, outputTokens: totalTokens - inputTokens, totalTokens },
  }
}

async function generate(ai: GoogleGenAI, model: string, request: RecognitionRequest): Promise<ModelReply> {
  const response = await ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts: toParts(request) }],
    config: {
      systemInstruction: RECOGNITION_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: recognitionSchema,
      temperature: 0,
    },
  })
  return replyOf(response, model)
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export async function askGemini(request: RecognitionRequest, apiKey: string, models: string[]): Promise<ModelReply> {
  const ai = new GoogleGenAI({ apiKey })
  let lastError: unknown = new Error('Не задано жодної моделі Gemini')
  for (const model of models) {
    for (const delay of [0, RETRY_DELAY_MS]) {
      if (delay) await sleep(delay)
      try {
        return await generate(ai, model, request)
      } catch (error) {
        const status = geminiStatusOf(error)
        console.warn(`[recognize] ${model} → ${status ?? (error instanceof Error ? error.message : error)}`)
        if (status === null || (status !== NOT_FOUND && !OVERLOAD_STATUSES.has(status))) throw error
        lastError = error
        if (status === NOT_FOUND) break
      }
    }
  }
  throw lastError
}
