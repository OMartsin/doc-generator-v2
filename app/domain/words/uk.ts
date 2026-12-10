export type Gender = 'masculine' | 'feminine'

export type PluralForms = [one: string, few: string, many: string]

const UNITS: Record<Gender, string[]> = {
  masculine: ['', 'один', 'два', 'три', 'чотири', 'п’ять', 'шість', 'сім', 'вісім', 'дев’ять'],
  feminine: ['', 'одна', 'дві', 'три', 'чотири', 'п’ять', 'шість', 'сім', 'вісім', 'дев’ять'],
}

const TEENS = [
  'десять', 'одинадцять', 'дванадцять', 'тринадцять', 'чотирнадцять',
  'п’ятнадцять', 'шістнадцять', 'сімнадцять', 'вісімнадцять', 'дев’ятнадцять',
]

const TENS = ['', '', 'двадцять', 'тридцять', 'сорок', 'п’ятдесят', 'шістдесят', 'сімдесят', 'вісімдесят', 'дев’яносто']

const HUNDREDS = ['', 'сто', 'двісті', 'триста', 'чотириста', 'п’ятсот', 'шістсот', 'сімсот', 'вісімсот', 'дев’ятсот']

const SCALES: { forms: PluralForms; gender: Gender }[] = [
  { forms: ['', '', ''], gender: 'masculine' },
  { forms: ['тисяча', 'тисячі', 'тисяч'], gender: 'feminine' },
  { forms: ['мільйон', 'мільйони', 'мільйонів'], gender: 'masculine' },
  { forms: ['мільярд', 'мільярди', 'мільярдів'], gender: 'masculine' },
]

export function pluralUk(n: number, forms: PluralForms): string {
  const lastTwo = n % 100
  const last = n % 10
  if (lastTwo >= 11 && lastTwo <= 19) return forms[2]
  if (last === 1) return forms[0]
  if (last >= 2 && last <= 4) return forms[1]
  return forms[2]
}

function triadToWords(triad: number, gender: Gender): string[] {
  const hundreds = Math.floor(triad / 100)
  const rest = triad % 100
  const words = [HUNDREDS[hundreds]!]
  if (rest >= 10 && rest < 20) words.push(TEENS[rest - 10]!)
  else words.push(TENS[Math.floor(rest / 10)]!, UNITS[gender][rest % 10]!)
  return words.filter(Boolean)
}

export function numberToWordsUk(n: number, gender: Gender): string {
  if (n === 0) return 'нуль'
  const words: string[] = []
  let remaining = n
  for (let scale = 0; remaining > 0; scale++) {
    const triad = remaining % 1000
    if (triad > 0) {
      const { forms, gender: scaleGender } = SCALES[scale]!
      const triadWords = triadToWords(triad, scale === 0 ? gender : scaleGender)
      words.unshift(...triadWords, pluralUk(triad, forms))
    }
    remaining = Math.floor(remaining / 1000)
  }
  return words.filter(Boolean).join(' ')
}
