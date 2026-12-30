import type { Field, GlobalConfig } from 'payload'

import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'

// Outside this range the rate was typed upside down (0.3 instead of 3.3) or
// with a slipped decimal point, and every price abroad would be wrong with it.
const LOWEST_PLAUSIBLE_RATE = 1
const HIGHEST_PLAUSIBLE_RATE = 10

function rateField(name: string, label: string, example: string): Field {
  return {
    name,
    type: 'number',
    label,
    required: true,
    min: LOWEST_PLAUSIBLE_RATE,
    max: HIGHEST_PLAUSIBLE_RATE,
    admin: { description: `כמה שקלים שווה יחידה אחת, למשל ${example}.`, step: 0.01 },
  }
}

// Books and shipping are priced in shekels only; the dollar and euro prices
// are worked out from these two numbers (src/lib/shop/exchangeRates.ts).
export const ExchangeRates: GlobalConfig = {
  slug: 'exchangeRates',
  label: 'שערי מטבע',
  admin: {
    group: 'הגדרות',
    description:
      'כל המחירים נקבעים בשקלים. המחיר בדולרים וביורו מחושב לפי השערים כאן ומעוגל כלפי מעלה לדולר או ליורו שלם. שמירה מעדכנת מיד את כל המחירים באתר; הזמנות קיימות לא משתנות. מספיק לבדוק פעם בחודש, או כשהשער זז ביותר מחמישה אחוזים.',
  },
  hooks: {
    afterChange: [revalidateStorefront],
  },
  fields: [
    {
      type: 'row',
      fields: [rateField('usd', 'שער הדולר', '3.32'), rateField('eur', 'שער היורו', '3.54')],
    },
  ],
}
