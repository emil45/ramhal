import type { GlobalConfig } from 'payload'

import { INLINE_ROWS_CLASS_NAME } from '../collections/fields/inlineRows.ts'
import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'
import { validateContactPhone } from '../lib/admin/validateContactPhone.ts'
import { CURRENCIES } from '../lib/shop/currency.ts'
import { SOCIAL_PLATFORMS, validateSocialLinks, validateSocialLinkUrl } from '../lib/content/socialLinks.ts'

const PHONE_ROW_LABEL_COMPONENT = '/components/admin/PhoneRowLabel#PhoneRowLabel'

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
          name: 'morePhones',
          type: 'array',
          label: 'מספרים נוספים',
          labels: { singular: 'מספר', plural: 'מספרים' },
          admin: {
            className: INLINE_ROWS_CLASS_NAME,
            components: { RowLabel: PHONE_ROW_LABEL_COMPONENT },
            description: 'מופיעים בעמוד ׳צור קשר׳, מתחת לטלפון הראשי. ליד מספר שמסומן ׳יש ווטסאפ׳ מופיע כפתור שפותח איתו שיחה.',
          },
          fields: [
            {
              name: 'number',
              type: 'text',
              label: 'מספר',
              required: true,
              validate: validateContactPhone,
            },
            {
              name: 'hasWhatsApp',
              type: 'checkbox',
              label: 'יש ווטסאפ',
              defaultValue: false,
            },
          ],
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
          admin: { description: 'מופיע באתר. לכתובת הזאת נשלחת גם הודעה על כל הזמנה חדשה ששולמה.' },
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
