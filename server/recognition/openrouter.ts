import type { RecognitionRequest } from '#shared/types/recognition'
import { toJsonSchema } from './json-schema'
import { RECOGNITION_PROMPT } from './prompt'
import { promptParts, type ModelReply } from './reply'
import { recognitionSchema } from './schema'

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'

type ContentPart = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }

interface ChatResponse {
  model: string
  choices: { message: { content: string | null } }[]
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number }
}

function toContent(request: RecognitionRequest): ContentPart[] {
  return promptParts(request).map(part => part.kind === 'image'
    ? { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${part.data}` } }
    : { type: 'text', text: part.text })
}

export async function askOpenRouter(request: RecognitionRequest, apiKey: string, model: string): Promise<ModelReply> {
  const response = await $fetch<ChatResponse>(OPENROUTER_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: {
      model,
      temperature: 0,
      messages: [
        { role: 'system', content: RECOGNITION_PROMPT },
        { role: 'user', content: toContent(request) },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'recognition', strict: false, schema: toJsonSchema(recognitionSchema) },
      },
    },
  })
  const text = response.choices[0]?.message.content
  if (!text) throw createError({ statusCode: 502, message: 'OpenRouter не повернув відповідь' })
  const usage = response.usage
  return {
    text,
    usage: {
      model: response.model ?? model,
      inputTokens: usage?.prompt_tokens ?? 0,
      outputTokens: usage?.completion_tokens ?? 0,
      totalTokens: usage?.total_tokens ?? 0,
    },
  }
}
