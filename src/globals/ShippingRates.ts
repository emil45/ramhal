import type { GlobalConfig } from 'payload'

import { INLINE_ROWS_CLASS_NAME } from '../collections/fields/inlineRows.ts'
import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'
import { validateBookCountPrices } from '../lib/admin/validateBookCountPrices.ts'
import { validateMoneyAmount } from '../lib/admin/validateMoneyAmount.ts'

// What sending an order costs the customer, in shekels only. The calculation
// itself is a pure function in src/lib/shop/shipping.ts; this global only
// holds the numbers it reads.
export const ShippingRates: GlobalConfig = {
  slug: 'shippingRates',
  label: 'מחירי משלוח',
  admin: {
    group: 'הגדרות',
    description: 'המשלוח מתווסף למחיר הספרים בשורה נפרדת, בעגלה ובתשלום. כל הסכומים בשקלים.',
  },
  hooks: {
    afterChange: [revalidateStorefront],
  },
  fields: [
    {
      name: 'israel',
      type: 'group',
      label: 'משלוח בישראל',
      admin: { description: 'מחיר קבוע להזמנה, בלי קשר למספר הספרים. איסוף עצמי מהמכון תמיד חינם.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'registeredMailPrice',
              type: 'number',
              label: 'דואר רשום',
              required: true,
              min: 0,
              validate: validateMoneyAmount,
            },
            {
              name: 'courierPrice',
              type: 'number',
              label: 'שליח עד הבית',
              required: true,
              min: 0,
              validate: validateMoneyAmount,
            },
          ],
        },
        {
          name: 'freeRegisteredMailAbove',
          type: 'number',
          label: 'דואר רשום חינם בקנייה מעל',
          min: 0,
          admin: {
            description: 'לפי מחיר הספרים בלבד, בלי המשלוח. אם משאירים ריק, אין משלוח חינם.',
          },
        },
      ],
    },
    {
      name: 'abroad',
      type: 'group',
      label: 'משלוח לחו״ל',
      admin: { description: 'המחיר נקבע לפי המדינה ומספר הספרים, ותמיד בתשלום.' },
      fields: [
        {
          name: 'isOpen',
          type: 'checkbox',
          label: 'אפשר להזמין לחו״ל',
          defaultValue: false,
          admin: {
            description: 'כל עוד לא מסומן, האתר שולח בישראל בלבד והמחירים שלמטה הם טיוטה. סמנו רק אחרי שעדכנתם אותם.',
          },
        },
        {
          name: 'zones',
          type: 'array',
          label: 'אזורי משלוח',
          labels: { singular: 'אזור', plural: 'אזורים' },
          // Every zone holds a whole price list; closed rows that name themselves keep the page readable.
          admin: { initCollapsed: true, components: { RowLabel: '/components/admin/ShippingZoneRowLabel#ShippingZoneRowLabel' } },
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'שם',
              required: true,
              admin: { description: 'למשל אירופה, ארצות הברית.' },
            },
            {
              name: 'countries',
              type: 'text',
              label: 'מדינות',
              hasMany: true,
              required: true,
              admin: {
                description: 'קודי מדינה בני שתי אותיות (ISO), למשל FR, US. האתר שולח רק למדינות שמופיעות כאן.',
              },
            },
            {
              name: 'bookCountPrices',
              type: 'array',
              label: 'מחיר לפי מספר ספרים',
              labels: { singular: 'מחיר', plural: 'מחירים' },
              required: true,
              minRows: 1,
              validate: validateBookCountPrices,
              admin: {
                className: INLINE_ROWS_CLASS_NAME,
                description: 'הזמנה גדולה מהמספר הגבוה ביותר ברשימה מחושבת כשתי חבילות או יותר.',
                components: { RowLabel: '/components/admin/BookCountPriceRowLabel#BookCountPriceRowLabel' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'upToBooks',
                      type: 'number',
                      label: 'עד כמה ספרים',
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
          ],
        },
      ],
    },
  ],
}
