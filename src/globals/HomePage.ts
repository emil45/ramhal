import { getDictionary } from '../app/(frontend)/dictionary.ts'
import { revalidateStorefront } from '../collections/hooks/revalidateStorefront.ts'
import { LONGEST_HOME_OPENING_TEXT } from '../lib/content/homeOpening.ts'
import { DEFAULT_LOCALE, isLocale } from '../lib/locale/locale.ts'
import { localePath } from '../lib/locale/routes.ts'

import type { GlobalConfig } from 'payload'

import type { HomeOpeningText } from '../lib/content/homeOpening.ts'

// The form opens with the words the site shows now, so that an editor changes them instead of guessing.
function siteText(text: HomeOpeningText) {
  return ({ locale }: { locale?: string }) =>
    getDictionary(locale && isLocale(locale) ? locale : DEFAULT_LOCALE).home[text]
}

// The words that open the homepage, above the books. The announcements and
// events before them are collections of their own.
export const HomePage: GlobalConfig = {
  slug: 'homePage',
  label: 'כותרת דף הבית',
  admin: {
    group: 'דף הבית',
    description:
      'הכותרת והפתיח בדף הבית, מעל הספרים. לכל שפה טקסט משלה: אנגלית וצרפתית נמצאות תחת ׳תרגום׳. שדה ריק מחזיר את הטקסט המקורי. שמירה מעדכנת מיד את האתר.',
    preview: (_homePage, { locale }) => (isLocale(locale) ? localePath(locale, '/') : null),
  },
  hooks: {
    afterChange: [revalidateStorefront],
  },
  fields: [
    {
      name: 'heroTitle',
      type: 'text',
      label: 'כותרת',
      localized: true,
      maxLength: LONGEST_HOME_OPENING_TEXT.heroTitle,
      defaultValue: siteText('heroTitle'),
    },
    {
      name: 'heroSecondLine',
      type: 'text',
      label: 'שורה שנייה',
      localized: true,
      maxLength: LONGEST_HOME_OPENING_TEXT.heroSecondLine,
      defaultValue: siteText('heroSecondLine'),
    },
    {
      name: 'tagline',
      type: 'textarea',
      label: 'פתיח',
      localized: true,
      maxLength: LONGEST_HOME_OPENING_TEXT.tagline,
      defaultValue: siteText('tagline'),
      admin: { description: 'מופיע גם בתחתית כל עמוד, בתוצאות החיפוש ובקישורים ששולחים.' },
    },
  ],
}
