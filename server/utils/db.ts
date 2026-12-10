import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

let client: NeonQueryFunction<false, false> | null = null

export function useDb(): NeonQueryFunction<false, false> {
  if (!client) {
    const url = process.env.DATABASE_URL
    if (!url) throw createError({ statusCode: 500, message: 'DATABASE_URL не налаштовано' })
    client = neon(url)
  }
  return client
}
