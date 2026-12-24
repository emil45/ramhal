import { localizedDisplayTitleFields } from './fields/localizedDisplayTitleFields.ts'
import { computeDisplayTitleBeforeChange } from './hooks/displayTitle.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'
import { requiredInAtLeastOneLocale } from './validators/requiredInAtLeastOneLocale.ts'

import type { CollectionConfig } from 'payload'

import { validateNewsLinkUrl } from '@/lib/content/newsLink'

// One-off events — a hilula, a seminar. Recurring shiurim are NOT events; they
// live in the schedule global. The two look alike on the page and are
// nothing alike in the admin.
export const Events: CollectionConfig = {
  slug: 'events',
  labels: {
    singular: 'אירוע',
    plural: 'אירועים',
  },
  admin: {
    group: 'תוכן',
    description: 'אירועים חד-פעמיים, כמו הילולה או סמינר. אירוע נשאר באתר עד שמוחקים אותו.',
    useAsTitle: 'displayTitle',
    defaultColumns: ['displayTitle', 'displayTitleLocale', 'startsAt', 'location'],
  },
  defaultSort: '-startsAt',
  hooks: {
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
    beforeChange: [computeDisplayTitleBeforeChange('events')],
  },
  fields: [
    ...localizedDisplayTitleFields(),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'תוכן',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'כותרת',
              required: false, // enforced by validate below, in at least one locale, not this one
              localized: true,
              validate: requiredInAtLeastOneLocale('events'),
            },
            {
              name: 'description',
              type: 'richText',
              label: 'תיאור',
              localized: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'time',
                  type: 'text',
                  label: 'שעה',
                  admin: { description: 'למשל 20:00' },
                },
                {
                  name: 'phone',
                  type: 'text',
                  label: 'טלפון לפרטים',
                },
              ],
            },
            {
              name: 'artwork',
              type: 'upload',
              relationTo: 'media',
              label: 'תמונת רקע',
              admin: {
                description:
                  'צילום בלי כיתוב, לרוחב ביחס 3:2 (למשל 1536×1024), כשהנושא במרכז. ממלא את ראש דף הבית, והפרטים נכתבים לידו. פריט בלי תמונת רקע ובלי מודעה לא מוצג בדף הבית.',
              },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'מודעה',
              admin: {
                description:
                  'מודעה מעוצבת שהכיתוב כבר בתוכה, לרוחב ביחס 16:9 (למשל 1600×900). מוצגת בשלמותה, ורק כשאין תמונת רקע.',
              },
            },
            {
              name: 'mobileImage',
              type: 'upload',
              relationTo: 'media',
              label: 'מודעה לטלפון',
              admin: {
                description:
                  'לא חובה. אותה מודעה לאורך, ביחס 4:5 (למשל 1080×1350), שמוצגת בטלפון. בלעדיה הטלפון מציג את המודעה הרגילה.',
              },
            },
            {
              name: 'link',
              type: 'group',
              label: 'קישור',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'טקסט הקישור',
                      localized: true,
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'כתובת',
                      validate: validateNewsLinkUrl,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'startsAt',
      type: 'date',
      label: 'תאריך התחלה',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'location',
      type: 'text',
      label: 'מיקום',
      localized: true,
      admin: { position: 'sidebar' },
    },
  ],
}
