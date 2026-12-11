import { Type, type Schema } from '@google/genai'

const text = (description: string): Schema => ({ type: Type.STRING, nullable: true, description })

const FIELDS = [
  'role', 'fullName', 'shortName', 'edrpou', 'ipn', 'address', 'iban', 'bank', 'phone',
  'signerPosition', 'signerName', 'contractNumber', 'contractDate', 'orderNumber', 'orderDate',
  'amount', 'currency', 'route', 'splitAmounts', 'rateDate', 'vehicle', 'driver',
]

const routePoint: Schema = {
  type: Type.OBJECT,
  properties: {
    uk: { type: Type.STRING, description: 'Населений пункт і країна українською: "Кедайняй, Литва"' },
    en: { type: Type.STRING, description: 'Те саме англійською: "Kedainiai, Lithuania"' },
  },
  required: ['uk', 'en'],
}

export const recognitionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    counterparty: {
      type: Type.OBJECT,
      properties: {
        role: { type: Type.STRING, nullable: true, enum: ['customer', 'forwarder'] },
        fullName: text('Повна офіційна назва'),
        shortName: text('Скорочена назва, напр. ТОВ «СТАР-СВІТ ТРАНС»'),
        edrpou: text('Код ЄДРПОУ (8 цифр) або РНОКПП ФОП (10 цифр), лише цифри'),
        ipn: text('ІПН платника ПДВ (12 цифр), лише якщо явно вказаний'),
        address: text('Юридична адреса'),
        iban: text('IBAN без пробілів'),
        bank: text('Назва банку'),
        phone: text('Телефон'),
        signerPosition: text('Посада підписанта, напр. Директор'),
        signerName: text('Ім’я та ПРІЗВИЩЕ підписанта, напр. Оксана БОРОВЕЦЬ'),
      },
    },
    basis: {
      type: Type.OBJECT,
      properties: {
        combined: { type: Type.BOOLEAN, nullable: true, description: 'true, якщо це один документ Договір-заявка' },
        contractNumber: text('Номер договору'),
        contractDate: text('Дата договору, РРРР-ММ-ДД'),
        orderNumber: text('Номер заявки'),
        orderDate: text('Дата заявки, РРРР-ММ-ДД'),
      },
    },
    amount: { type: Type.NUMBER, nullable: true, description: 'Загальна вартість рейсу' },
    currency: { type: Type.STRING, nullable: true, enum: ['UAH', 'EUR', 'USD'] },
    amountIncludesVat: { type: Type.BOOLEAN, nullable: true, description: 'false лише якщо прямо написано "без ПДВ"' },
    route: { type: Type.ARRAY, items: routePoint, description: 'Завантаження і розвантаження; пункт поділу лише на явне прохання Інструкції' },
    splitAmounts: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: 'Суми ділянок з Інструкції, крім останньої; порожньо, якщо поділу не просили' },
    splitCurrency: { type: Type.STRING, nullable: true, enum: ['UAH', 'EUR', 'USD'], description: 'Валюта сум ділянок з Інструкції' },
    rateDate: text('Дата курсу НБУ з Інструкції, РРРР-ММ-ДД'),
    vehicle: text('Тягач і причіп, напр. DAF AT6032ЕМ/KOGEL AT5973ХР'),
    driver: text('Прізвище, ім’я та по батькові водія повністю, кирилицею'),
    sources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { field: { type: Type.STRING, enum: FIELDS }, source: { type: Type.STRING } },
        required: ['field', 'source'],
      },
    },
    alternatives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          field: { type: Type.STRING, enum: FIELDS },
          value: { type: Type.STRING },
          source: { type: Type.STRING },
        },
        required: ['field', 'value', 'source'],
      },
    },
  },
  required: ['counterparty', 'basis', 'route', 'splitAmounts', 'sources', 'alternatives'],
}
