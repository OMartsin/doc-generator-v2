import type { Schema } from '@google/genai'

export type JsonSchema = Record<string, unknown>

export function toJsonSchema(schema: Schema): JsonSchema {
  const type = schema.type?.toLowerCase()
  const result: JsonSchema = { type: schema.nullable ? [type, 'null'] : type }
  if (schema.description) result.description = schema.description
  if (schema.enum) result.enum = schema.nullable ? [...schema.enum, null] : schema.enum
  if (schema.items) result.items = toJsonSchema(schema.items)
  if (schema.properties) {
    result.properties = Object.fromEntries(
      Object.entries(schema.properties).map(([key, value]) => [key, toJsonSchema(value)]))
  }
  if (schema.required) result.required = schema.required
  return result
}
