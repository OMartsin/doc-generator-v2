import { createHash, randomBytes } from 'node:crypto'

const password = process.argv[2]
if (!password) {
  console.error('Usage: npm run hash-password -- "<password>"')
  process.exit(1)
}

console.log(`NUXT_AUTH_PASSWORD_HASH=${createHash('sha256').update(password).digest('hex')}`)
console.log(`NUXT_AUTH_SESSION_SECRET=${randomBytes(32).toString('hex')}`)
