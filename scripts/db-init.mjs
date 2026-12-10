import { readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('Set DATABASE_URL first')
  process.exit(1)
}

const sql = neon(url)
const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8')
for (const statement of schema.split(';').map(s => s.trim()).filter(Boolean)) {
  await sql.query(statement)
}
console.log('Schema applied')
