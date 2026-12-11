import type { RecognitionRequest, RecognitionUsage } from '#shared/types/recognition'

export type ModelUsage = Omit<RecognitionUsage, 'durationMs'>

export interface ModelReply {
  text: string
  usage: ModelUsage
}

export type PromptPart = { kind: 'text'; text: string } | { kind: 'image'; data: string }

export function promptParts(request: RecognitionRequest): PromptPart[] {
  const parts: PromptPart[] = []
  for (const file of request.files) {
    parts.push({ kind: 'text', text: `--- Файл: ${file.name} ---` })
    for (const part of file.parts) {
      parts.push(part.kind === 'image' ? { kind: 'image', data: part.data } : { kind: 'text', text: part.text })
    }
  }
  if (request.instruction.trim()) parts.push({ kind: 'text', text: `--- Інструкція ---\n${request.instruction}` })
  return parts
}
