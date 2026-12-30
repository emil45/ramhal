import type { GlobalConfig } from 'payload'

import { INLINE_ROWS_CLASS_NAME } from '../collections/fields/inlineRows.ts'
import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'
import { CURRENCIES } from '../lib/shop/currency.ts'
import { SOCIAL_PLATFORMS, validateSocialLinks, validateSocialLinkUrl } from '../lib/content/socialLinks.ts'

// Contact details, social links, the currency shown per locale.
export const SiteSettings: GlobalConfig = {
  slug: 'siteSettings',
  label: 'הגדרות האתר',
  admin: { group: 'הגדרות', description: 'פרטי הקשר, הרשתות החברתיות והמטבע שמוצג בכל שפה.' },
  hooks: {
    afterChange: [revalidateStorefront],
  },
  fields: [
    {
      name: 'donatePhoto',
      type: 'upload',
      label: 'תמונת עמוד התרומות',
      relationTo: 'media',
    },
    {
      name: 'contact',
      type: 'group',
      label: 'יצירת קשר',
      fields: [
        {
          name: 'address',
          type: 'text',
          label: 'כתובת',
          localized: true,
        },
        {
          name: 'phone',
          type: 'text',
          label: 'טלפון',
        },
        {
          name: 'mobilePhone',
          type: 'text',
          label: 'טלפון נייד',
          admin: { description: 'מופיע בעמוד ׳צור קשר׳.' },
        },
        {
          name: 'mobileHasWhatsApp',
          type: 'checkbox',
          label: 'אפשר לכתוב לנייד גם בווטסאפ',
          defaultValue: false,
          admin: { description: 'כשמסומן, בעמוד ׳צור קשר׳ מופיע כפתור שפותח שיחת ווטסאפ עם המספר הנייד.' },
        },
        {
          name: 'phoneHours',
          type: 'textarea',
          label: 'שעות מענה טלפוני',
          localized: true,
          admin: { description: 'מופיע בעמוד ׳צור קשר׳. שדה ריק לא מוצג.' },
        },
        {
          name: 'openingHours',
          type: 'textarea',
          label: 'שעות פתיחה',
          localized: true,
          admin: { description: 'מופיע בעמוד ׳צור קשר׳. שדה ריק לא מוצג.' },
        },
        {
          name: 'email',
          type: 'email',
          label: 'דוא"ל',
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'קישורי רשתות חברתיות',
      labels: { singular: 'קישור', plural: 'קישורים' },
      maxRows: SOCIAL_PLATFORMS.length,
      validate: validateSocialLinks,
      admin: { className: INLINE_ROWS_CLASS_NAME },
      fields: [
        {
          name: 'platform',
          type: 'select',
          label: 'פלטפורמה',
          required: true,
          options: [
            { label: 'Facebook', value: 'facebook' },
            { label: 'YouTube', value: 'youtube' },
          ],
        },
        {
          name: 'url',
          type: 'text',
          label: 'כתובת',
          required: true,
          validate: validateSocialLinkUrl,
          admin: {
            description: 'כתובת מלאה שמתחילה ב־https://',
          },
        },
      ],
    },
    {
      name: 'currencyByLocale',
      type: 'array',
      label: 'מטבע לפי שפה',
      labels: { singular: 'מטבע', plural: 'מטבעות' },
      admin: {
        className: INLINE_ROWS_CLASS_NAME,
        description: 'המטבע שמוצג כברירת מחדל בכל שפה.',
      },
      fields: [
        {
          name: 'locale',
          type: 'select',
          label: 'שפה',
          required: true,
          options: [
            { label: 'עברית', value: 'he' },
            { label: 'English', value: 'en' },
            { label: 'Français', value: 'fr' },
          ],
        },
        {
          name: 'currency',
          type: 'select',
          label: 'מטבע',
          required: true,
          options: CURRENCIES.map((currency) => ({ label: currency, value: currency })),
        },
      ],
    },
  ],
}
