import { DAY_ONLY_DATE_ADMIN } from './fields/adminDate.ts'
import { localizedDisplayTitleFields } from './fields/localizedDisplayTitleFields.ts'
import { newsLinkFields } from './fields/newsLinkFields.ts'
import { newsOverviewFields } from './fields/newsOverviewFields.ts'
import { newsPictureFields } from './fields/newsPictureFields.ts'
import { computeDisplayTitleBeforeChange } from './hooks/displayTitle.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'
import { requiredInAtLeastOneLocale } from './validators/requiredInAtLeastOneLocale.ts'

import type { CollectionConfig } from 'payload'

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
    group: 'דף הבית',
    description: 'אירועים חד-פעמיים, כמו הילולה או סמינר. אירוע נשאר באתר עד שמוחקים אותו.',
    useAsTitle: 'displayTitle',
    defaultColumns: ['displayTitle', 'newsPicture', 'newsStatus', 'startsAt', 'location'],
  },
  defaultSort: '-startsAt',
  hooks: {
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
    beforeChange: [computeDisplayTitleBeforeChange('events')],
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
      validate: requiredInAtLeastOneLocale('events'),
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          type: 'date',
          label: 'תאריך האירוע',
          required: true,
          admin: DAY_ONLY_DATE_ADMIN,
        },
        { name: 'time', type: 'text', label: 'שעה', admin: { description: 'למשל 20:00' } },
      ],
    },
    { name: 'location', type: 'text', label: 'מיקום', localized: true },
    ...newsPictureFields(),
    {
      name: 'description',
      type: 'richText',
      label: 'תיאור',
      localized: true,
    },
    {
      type: 'collapsible',
      label: 'טלפון וקישור (לא חובה)',
      admin: { initCollapsed: true },
      fields: [{ name: 'phone', type: 'text', label: 'טלפון לפרטים' }, ...newsLinkFields()],
    },
  ],
}
