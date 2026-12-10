export const CARRIER_NAME = 'ФОП Марцін Василь Богданович'

export const VEHICLES = ['DAF AT6032ЕМ/KOGEL AT5973ХР', 'DAF AT6032НН/KOGEL AT3242XF']

export const DRIVERS = ['Марцін Василь Богданович', 'Люклян Юрій Петрович']

function wordsOf(name: string): string[] {
  return name.toLowerCase().split(/[\s.,]+/).filter(Boolean)
}

export function fullDriverName(name: string): string {
  const words = wordsOf(name)
  return DRIVERS.find(driver => words.includes(wordsOf(driver)[0]!)) ?? name.trim()
}
