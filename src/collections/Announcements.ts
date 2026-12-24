import { localizedDisplayTitleFields } from './fields/localizedDisplayTitleFields.ts'
import { computeDisplayTitleBeforeChange } from './hooks/displayTitle.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'
import { requiredInAtLeastOneLocale } from './validators/requiredInAtLeastOneLocale.ts'

import type { CollectionConfig } from 'payload'

import { validateNewsLinkUrl } from '@/lib/content/newsLink'

// Visibility is manual: the storefront shows every announcement that exists,
// and the son deletes one when it is over. startsAt is
// the date shown with it and the order it is listed in, not a schedule.
export const Announcements: CollectionConfig = {
  slug: 'announcements',
  labels: {
    singular: 'הודעה',
    plural: 'הודעות',
  },
  admin: {
    group: 'תוכן',
    description: 'ההודעות שמופיעות בדף הבית. הודעה נשארת באתר עד שמוחקים אותה.',
    useAsTitle: 'displayTitle',
    defaultColumns: ['displayTitle', 'displayTitleLocale', 'startsAt'],
  },
  defaultSort: '-startsAt',
  hooks: {
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
    beforeChange: [computeDisplayTitleBeforeChange('announcements')],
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
              validate: requiredInAtLeastOneLocale('announcements'),
            },
            {
              name: 'body',
              type: 'richText',
              label: 'תוכן',
              localized: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'days',
                  type: 'text',
                  label: 'מתי',
                  localized: true,
                  admin: { description: 'למשל: בכל יום חמישי' },
                },
                {
                  name: 'time',
                  type: 'text',
                  label: 'שעה',
                  admin: { description: 'למשל 20:00' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'location',
                  type: 'text',
                  label: 'מיקום',
                  localized: true,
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
      label: 'תאריך',
      required: true,
      admin: { position: 'sidebar' },
    },
  ],
}
