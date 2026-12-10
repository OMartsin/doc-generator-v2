const ONES = [
  '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
]

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

const SCALES = ['', 'thousand', 'million', 'billion']

function triadToWords(triad: number): string {
  const hundreds = Math.floor(triad / 100)
  const rest = triad % 100
  const words: string[] = []
  if (hundreds) words.push(ONES[hundreds]!, 'hundred')
  if (rest >= 20) words.push(rest % 10 ? `${TENS[Math.floor(rest / 10)]}-${ONES[rest % 10]}` : TENS[rest / 10]!)
  else if (rest > 0) words.push(ONES[rest]!)
  return words.join(' ')
}

export function numberToWordsEn(n: number): string {
  if (n === 0) return 'zero'
  const words: string[] = []
  let remaining = n
  for (let scale = 0; remaining > 0; scale++) {
    const triad = remaining % 1000
    if (triad > 0) words.unshift([triadToWords(triad), SCALES[scale]].filter(Boolean).join(' '))
    remaining = Math.floor(remaining / 1000)
  }
  return words.join(' ')
}
