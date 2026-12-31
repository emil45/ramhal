import type { Field, GlobalConfig } from 'payload'

import { getDictionary } from '../app/(frontend)/dictionary.ts'
import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'
import { DEFAULT_LOGO_SIZE } from '../lib/content/logoSize.ts'
import { LONGEST_MENU_NAME, MENU_PAGES } from '../lib/content/menuNames.ts'
import { LOGO_MIME_TYPES } from '../lib/content/siteLogo.ts'
import { DEFAULT_LOCALE, isLocale } from '../lib/locale/locale.ts'
import { localePath } from '../lib/locale/routes.ts'

import type { LogoSize } from '../lib/content/logoSize.ts'
import type { MenuPage } from '../lib/content/menuNames.ts'

const LOGO_SIZE_OPTIONS: { label: string; value: LogoSize }[] = [
  { label: 'רגיל', value: 'regular' },
  { label: 'גדול', value: 'large' },
  { label: 'גדול מאוד', value: 'largest' },
]

// The label stays the site's own Hebrew name, so that an editor can tell which
// page a field belongs to after renaming it.
function menuNameField(page: MenuPage): Field {
  return {
    name: page,
    type: 'text',
    label: getDictionary(DEFAULT_LOCALE).nav[page],
    localized: true,
    maxLength: LONGEST_MENU_NAME,
    defaultValue: ({ locale }) => getDictionary(locale && isLocale(locale) ? locale : DEFAULT_LOCALE).nav[page],
  }
}

// The logo, its size and the names of the menu's links. Which pages the menu
// holds, and their order, are fixed in the Header component.
export const SiteHeader: GlobalConfig = {
  slug: 'siteHeader',
  label: 'לוגו ותפריט עליון',
  admin: {
    group: 'דף הבית',
    description: 'הלוגו, הגודל שלו ושמות הכפתורים בראש כל עמודי האתר. שמירה מעדכנת מיד את האתר.',
    preview: (_header, { locale }) => (isLocale(locale) ? localePath(locale, '/') : null),
  },
  hooks: {
    afterChange: [revalidateStorefront],
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      label: 'החלפת הלוגו',
      relationTo: 'media',
      filterOptions: { mimeType: { in: LOGO_MIME_TYPES } },
      admin: {
        description:
          'כל עוד אין כאן תמונה, מוצג הלוגו הנוכחי של המכון. תמונה שמעלים כאן מחליפה אותו בראש האתר ובתחתיתו, והסרת התמונה מחזירה אותו. מומלץ קובץ PNG עם רקע שקוף, כי תחתית האתר כהה.',
      },
    },
    {
      name: 'logoSize',
      type: 'radio',
      label: 'גודל הלוגו',
      required: true,
      defaultValue: DEFAULT_LOGO_SIZE,
      options: LOGO_SIZE_OPTIONS,
      admin: { description: 'משותף לכל השפות ולכל עמודי האתר. בטלפון הלוגו גדל פחות, כדי להשאיר מקום לכפתורים.' },
    },
    {
      name: 'menuNames',
      type: 'group',
      label: 'שמות הכפתורים בתפריט',
      admin: {
        description:
          'השמות מופיעים בתפריט ובתחתית האתר. לכל שפה שמות משלה: אנגלית וצרפתית נמצאות תחת ׳תרגום׳. שדה ריק מחזיר את השם המקורי. שמות קצרים נשארים בשורה אחת; כשאין מקום, התפריט עובר לשתי שורות.',
      },
      fields: MENU_PAGES.map(menuNameField),
    },
  ],
}
