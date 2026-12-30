import { DAY_ONLY_DATE_ADMIN } from './fields/adminDate.ts'
import { localizedDisplayTitleFields } from './fields/localizedDisplayTitleFields.ts'
import { newsLinkFields } from './fields/newsLinkFields.ts'
import { newsOverviewFields } from './fields/newsOverviewFields.ts'
import { newsPictureFields } from './fields/newsPictureFields.ts'
import { computeDisplayTitleBeforeChange } from './hooks/displayTitle.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'
import { requiredInAtLeastOneLocale } from './validators/requiredInAtLeastOneLocale.ts'

import type { CollectionConfig } from 'payload'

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
    group: 'דף הבית',
    description: 'ההודעות שמופיעות בדף הבית. הודעה נשארת באתר עד שמוחקים אותה.',
    useAsTitle: 'displayTitle',
    defaultColumns: ['displayTitle', 'newsPicture', 'newsStatus', 'startsAt'],
  },
  defaultSort: '-startsAt',
  hooks: {
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
    beforeChange: [computeDisplayTitleBeforeChange('announcements')],
  },
  fields: [
    ...localizedDisplayTitleFields({ showsLanguageColumn: false }),
    ...newsOverviewFields(),
    {
      name: 'title',
      type: 'text',
      label: 'כותרת',
      required: false, // enforced by validate below, in at least one locale, not this one
      localized: true,
      validate: requiredInAtLeastOneLocale('announcements'),
    },
    ...newsPictureFields(),
    {
      name: 'body',
      type: 'richText',
      label: 'תוכן',
      localized: true,
    },
    {
      type: 'collapsible',
      label: 'מתי ואיפה (לא חובה)',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'days', type: 'text', label: 'מתי', localized: true, admin: { description: 'למשל: בכל יום חמישי' } },
            { name: 'time', type: 'text', label: 'שעה', admin: { description: 'למשל 20:00' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'location', type: 'text', label: 'מיקום', localized: true },
            { name: 'phone', type: 'text', label: 'טלפון לפרטים' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'תאריך וקישור (לא חובה)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'startsAt',
          type: 'date',
          label: 'תאריך ההודעה',
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: {
            ...DAY_ONLY_DATE_ADMIN,
            description: 'ממולא מעצמו בתאריך של היום. ההודעה החדשה ביותר מופיעה ראשונה, והתאריך נכתב באתר כשלא מילאו ״מתי״.',
          },
        },
        ...newsLinkFields(),
      ],
    },
  ],
}
