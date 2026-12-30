import type { GlobalConfig } from 'payload'

import { INLINE_ROWS_CLASS_NAME } from '../collections/fields/inlineRows.ts'
import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'
import { validateMoneyAmount } from '../lib/admin/validateMoneyAmount.ts'
import { validateWeightPrices } from '../lib/admin/validateWeightPrices.ts'

// What sending a parcel costs the customer, by destination and weight, in
// shekels only. The calculation itself is a pure function in
// src/lib/shop/shipping.ts; this global only holds the numbers it reads.
export const ShippingRates: GlobalConfig = {
  slug: 'shippingRates',
  label: 'מחירי משלוח',
  admin: {
    group: 'הגדרות',
    description:
      'מחיר המשלוח נקבע לפי המדינה ומשקל החבילה, ומתווסף למחיר הספרים בשורה נפרדת בעגלה ובתשלום. כל הסכומים בשקלים; הסכום בדולרים וביורו מחושב לפי ׳שערי מטבע׳.',
  },
  hooks: {
    afterChange: [revalidateStorefront],
  },
  fields: [
    {
      name: 'defaultBookWeightGrams',
      type: 'number',
      label: 'משקל של ספר שלא נשקל (גרם)',
      required: true,
      min: 1,
      admin: {
        description: 'המשקל, כולל אריזה, שבו מחשבים משלוח לספר שלא מילאו לו משקל בעמוד הספר.',
      },
    },
    {
      name: 'zones',
      type: 'array',
      label: 'אזורי משלוח',
      labels: { singular: 'אזור', plural: 'אזורים' },
      required: true,
      minRows: 1,
      // Every zone holds a whole price list; closed rows that name themselves keep the page readable.
      admin: { initCollapsed: true, components: { RowLabel: '/components/admin/ShippingZoneRowLabel#ShippingZoneRowLabel' } },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'שם',
          required: true,
          admin: {
            description: 'למשל ישראל, אירופה, שאר העולם.',
          },
        },
        {
          name: 'countries',
          type: 'text',
          label: 'מדינות',
          hasMany: true,
          required: true,
          admin: {
            description: 'קודי מדינה בני שתי אותיות (ISO), למשל IL, FR. האתר שולח רק למדינות שמופיעות כאן.',
          },
        },
        {
          name: 'weightPrices',
          type: 'array',
          label: 'מחיר לפי משקל',
          labels: { singular: 'מחיר', plural: 'מחירים' },
          required: true,
          minRows: 1,
          validate: validateWeightPrices,
          admin: {
            className: INLINE_ROWS_CLASS_NAME,
            description: 'חבילה כבדה מהמשקל הגבוה ביותר ברשימה מחושבת כשתי חבילות או יותר.',
            components: { RowLabel: '/components/admin/WeightPriceRowLabel#WeightPriceRowLabel' },
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'upToGrams',
                  type: 'number',
                  label: 'עד משקל (גרם)',
                  required: true,
                  min: 1,
                },
                {
                  name: 'price',
                  type: 'number',
                  label: 'מחיר בשקלים',
                  required: true,
                  min: 0,
                  validate: validateMoneyAmount,
                },
              ],
            },
          ],
        },
        {
          name: 'freeAboveUnits',
          type: 'number',
          label: 'משלוח חינם החל מ־(ספרים)',
          min: 0,
          admin: {
            description: 'משלוח חינם החל ממספר הספרים הזה. אם משאירים ריק — אין משלוח חינם.',
          },
        },
        {
          name: 'allowPickup',
          type: 'checkbox',
          label: 'איסוף עצמי מותר',
          defaultValue: false,
        },
        {
          name: 'isDefault',
          type: 'checkbox',
          label: 'ברירת מחדל',
          defaultValue: false,
          admin: {
            description: 'האזור שחל כשהיעד לא מתאים לאף אזור אחר. יש לסמן אזור אחד בדיוק.',
          },
        },
      ],
    },
  ],
}
