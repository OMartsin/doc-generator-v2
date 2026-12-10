interface NbuRate {
  cc: string
  rate: number
}

const NBU_URL = 'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange'

async function fetchNbuRates(date: string): Promise<NbuRate[]> {
  try {
    return await $fetch<NbuRate[]>(NBU_URL, { query: { date: date.replaceAll('-', ''), json: '' } })
  } catch {
    throw createError({ statusCode: 502, message: 'Сайт НБУ не відповідає, спробуйте пізніше' })
  }
}

export default defineEventHandler(async event => {
  const { date } = getQuery<{ date?: string }>(event)
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw createError({ statusCode: 400, message: 'Потрібна дата у форматі РРРР-ММ-ДД' })
  }
  const rates = await fetchNbuRates(date)
  const rateOf = (code: string) => rates.find(rate => rate.cc === code)?.rate
  const eur = rateOf('EUR')
  const usd = rateOf('USD')
  if (!eur || !usd) {
    const shown = date.split('-').reverse().join('.')
    throw createError({ statusCode: 422, message: `НБУ ще не встановив курс на ${shown}: курс публікують лише напередодні. Поставте сьогоднішню дату курсу і змініть її, коли курс з’явиться` })
  }
  return { UAH: 1, EUR: eur, USD: usd }
})
