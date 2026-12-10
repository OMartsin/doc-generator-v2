import { nextNumber } from '../../utils/journal-repo'

export default defineEventHandler(async event => {
  const { year } = getQuery<{ year?: string }>(event)
  return { number: await nextNumber(Number(year) || new Date().getFullYear()) }
})
