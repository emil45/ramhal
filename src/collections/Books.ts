import { localizedDisplayTitleFields } from './fields/localizedDisplayTitleFields.ts'
import { computeDisplayTitleBeforeChange } from './hooks/displayTitle.ts'
import { generateSlugFromTitle } from './hooks/generateSlugFromTitle.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'
import { requiredInAtLeastOneLocale } from './validators/requiredInAtLeastOneLocale.ts'
import { bookPreviewPath } from '../lib/admin/adminPreview.ts'
import { BOOK_LANGUAGES } from '../lib/books/bookLanguages.ts'
import { validateMoneyAmount } from '../lib/admin/validateMoneyAmount.ts'
import { validatePriceBeforeSale } from '../lib/admin/validatePriceBeforeSale.ts'
import { validateSwatch } from '../lib/admin/validateSwatch.ts'

import type { CollectionConfig } from 'payload'

// Why each book might need a human look before it's trusted — see
// scripts/scrape/reconcile.mjs, which computes these before import.
const REVIEW_REASONS = [
  { label: 'חסר תיאור', value: 'missing-description' },
  { label: 'פער מחירים', value: 'price-mismatch' },
  { label: 'לא קיים בעברית', value: 'absent-from-hebrew' },
  { label: 'התאמה לא ודאית', value: 'ambiguous-match' },
  { label: 'שפה לא ודאית', value: 'language-uncertain' },
  { label: 'מחיר אפס', value: 'zero-price' },
]

// Never zero: a book without a price is one nobody can buy, not a free one.
const LOWEST_BOOK_PRICE = 1

// Each book is a work, not a SKU — see CLAUDE.md.
export const Books: CollectionConfig = {
  slug: 'books',
  labels: {
    singular: 'ספר',
    plural: 'ספרים',
  },
  admin: {
    group: 'חנות',
    description: 'כל הספרים בקטלוג. שמירה מפרסמת את השינוי באתר מיד.',
    // he -> fr -> en, whichever exists — see localizedDisplayTitleFields.
    // Fixes the list, the relationship picker AND the document header at
    // once, since Payload renders useAsTitle in all three places.
    useAsTitle: 'displayTitle',
    // displayTitle must be first: Payload links only the first defaultColumns
    // entry to the edit view (buildColumnState isLinkedColumn), so this is
    // what makes a row title clickable.
    defaultColumns: ['displayTitle', 'cover', 'bookLanguage', 'price', 'inStock'],
    pagination: { defaultLimit: 25 },
    components: {
      beforeListTable: ['/components/admin/BookQuickFilters#BookQuickFilters'],
    },
    preview: (book, { locale }) => bookPreviewPath(book, locale),
  },
  hooks: {
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
    beforeChange: [computeDisplayTitleBeforeChange('books')],
  },
  fields: [
    ...localizedDisplayTitleFields(),
    {
      // The book as the shop shows it, in every language, before any input.
      // Presentational only: it stores nothing and reads the saved book.
      name: 'bookSummary',
      type: 'ui',
      label: 'סיכום הספר',
      admin: { components: { Field: '/components/admin/BookSummary#BookSummary' } },
    },
    {
      // Tabs and rows are layout only: regrouping fields here never changes the database.
      type: 'tabs',
      tabs: [
        {
          label: 'פרטי הספר',
          description: 'מה הספר, באיזו שפה נכתב ומי הוציא אותו.',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'כותרת',
              required: false, // enforced by validate below, in at least one locale, not this one
              localized: true,
              validate: requiredInAtLeastOneLocale('books'),
              admin: {
                description: 'כותרת הספר. אם הספר קיים רק בשפה אחת (למשל צרפתית בלבד), אפשר להשאיר את שאר השפות ריקות.',
              },
            },
            {
              name: 'subtitle',
              type: 'text',
              label: 'כותרת משנה',
              localized: true,
            },
            {
              name: 'creatorCredit',
              type: 'text',
              label: 'מחבר / עורך',
              localized: true,
              admin: {
                description: 'השם או הקרדיט המדויק שיופיע בעמוד הספר, למשל הרב בצלאל נאור.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  // The language the book is WRITTEN in — not the locale it is described in.
                  // See CLAUDE.md.
                  name: 'bookLanguage',
                  type: 'select',
                  label: 'שפת החיבור',
                  required: true,
                  options: [...BOOK_LANGUAGES],
                  admin: { width: '50%' },
                },
                {
                  // What KIND of work this is (a siddur, say) — never its language.
                  // Language lives only in bookLanguage beside it; the two used to
                  // duplicate each other. Not required: the importer only sets this
                  // from a human-reviewed list, so most books are left uncategorised
                  // rather than guessed.
                  name: 'category',
                  type: 'relationship',
                  label: 'קטגוריה',
                  relationTo: 'categories',
                  admin: {
                    width: '50%',
                    description: 'סוג החיבור (למשל: סידורים ומחזורים) — לא השפה.',
                  },
                },
              ],
            },
            {
              // Publisher is a field, like language, never a category: the shop's
              // two shelves are the institute's own books and everyone else's.
              name: 'fromInstitute',
              type: 'checkbox',
              label: 'בהוצאת מכון רמח״ל',
              defaultValue: true,
              admin: {
                description: 'בטלו את הסימון לספר של הוצאה אחרת; הוא יופיע בחנות תחת ׳הוצאות נוספות׳.',
              },
            },
            {
              name: 'publisherName',
              type: 'text',
              label: 'הוצאה לאור',
              localized: true,
              admin: {
                description: 'השאירו ריק כאשר ההוצאה היא מכון רמח״ל בלבד; מלאו כאשר יש שם אחר או הוצאה משותפת.',
              },
            },
            {
              type: 'collapsible',
              label: 'פרטים ביבליוגרפיים',
              admin: {
                initCollapsed: true,
                description: 'שנה, היקף, ISBN והסכמות. לא חובה.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'hebrewYear',
                      type: 'text',
                      label: 'שנה עברית',
                      admin: { width: '50%', description: 'למשל תשפ״ו.' },
                    },
                    {
                      name: 'publicationPlace',
                      type: 'text',
                      label: 'מקום הוצאה',
                      localized: true,
                      admin: { width: '50%', description: 'עיר ההוצאה לאור, אם היא ידועה.' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'extent',
                      type: 'text',
                      label: 'היקף הספר',
                      localized: true,
                      admin: { width: '50%', description: 'למשל 256 עמ׳ בעברית; 3 עמ׳ באנגלית (תקציר).' },
                    },
                    {
                      name: 'isbn',
                      type: 'text',
                      label: 'מספר ISBN',
                      admin: { width: '50%', description: 'אם קיים לספר מספר ISBN מודפס.' },
                    },
                  ],
                },
                {
                  name: 'endorsementCredits',
                  type: 'text',
                  label: 'הסכמות / המלצות',
                  localized: true,
                  admin: {
                    description: 'שמות נותני ההסכמות או ההמלצות, כפי שיופיעו בעמוד הספר.',
                  },
                },
                {
                  name: 'publishedAt',
                  type: 'date',
                  label: 'תאריך פרסום',
                  admin: {
                    description: 'קובע את הופעת הספר תחת "חדש באתר". השאירו ריק אם תאריך הפרסום האמיתי אינו ידוע.',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'מחיר ומלאי',
          description: 'מה הספר עולה, האם אפשר להזמין אותו, ואיך הוא מוצג בחנות.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  // Shekels, the only price anyone enters. Dollars and euros are
                  // worked out from it (src/lib/shop/bookPrices.ts), and shipping
                  // is always charged separately. Optional: a book without a price
                  // is shown in the shop but cannot be bought.
                  name: 'price',
                  type: 'number',
                  label: 'מחיר בשקלים',
                  min: LOWEST_BOOK_PRICE,
                  validate: validateMoneyAmount,
                  admin: {
                    description: 'מחיר הספר עצמו, בלי משלוח. ספר בלי מחיר מוצג באתר, אבל אי אפשר לקנות אותו.',
                    components: { Cell: '/components/admin/ShekelPriceCell#ShekelPriceCell' },
                  },
                },
                {
                  // Display only: the cart and the order always charge `price`.
                  name: 'priceBeforeSale',
                  type: 'number',
                  label: 'מחיר לפני מבצע',
                  min: LOWEST_BOOK_PRICE,
                  validate: validatePriceBeforeSale,
                  admin: {
                    description: 'לא חובה. כשממולא, האתר מציג את המחיר הזה מחוק ולידו את המחיר בפועל, עם תווית ׳מבצע׳.',
                  },
                },
              ],
            },
            {
              // What the price above comes to in every currency, before saving.
              name: 'pricePreview',
              type: 'ui',
              label: 'המחיר באתר',
              admin: { components: { Field: '/components/admin/PricePreview#PricePreview' } },
            },
            {
              name: 'inStock',
              type: 'checkbox',
              label: 'במלאי',
              defaultValue: true,
              admin: {
                description: 'בטלו את הסימון כשהספר אזל; הוא יוסתר מהאתר עד שתסמנו אותו שוב.',
                components: { Cell: '/components/admin/StockSwitchCell#StockSwitchCell' },
              },
            },
            {
              name: 'markedNew',
              type: 'checkbox',
              label: 'חדש',
              defaultValue: false,
              admin: {
                description: 'מציג תווית ׳חדש׳ על הספר בחנות, עד שמבטלים את הסימון.',
              },
            },
            {
              name: 'featuredOnHomepage',
              type: 'checkbox',
              label: 'מוצג בדף הבית',
              defaultValue: false,
              admin: {
                description: 'הספר מופיע בדף הבית, אחרי הספרים החדשים, עד שמבטלים את הסימון.',
              },
            },
            {
              // Empty until someone weighs the book; shipping then counts it at the
              // weight set in the shipping rates (bookWeightGrams, src/lib/shop/cart.ts).
              name: 'weightGrams',
              type: 'number',
              label: 'משקל (גרם)',
              min: 1,
              admin: {
                description: 'משקל הספר כולל אריזה, לחישוב המשלוח. אם ריק, מחושב לפי המשקל הקבוע ב׳מחירי משלוח׳.',
              },
            },
            {
              name: 'shippingUnits',
              type: 'number',
              label: 'נחשב כמספר ספרים',
              required: true,
              defaultValue: 1,
              min: 1,
              admin: {
                description: 'לכמה ספרים נחשב הפריט הזה, גם במשלוח חינם וגם במשקל כשלא נשקל. בדרך כלל 1; לסט של שבעה כרכים 7.',
              },
            },
          ],
        },
        {
          label: 'תמונות וצבעים',
          description: 'העטיפה היא התמונה הראשונה שרואים בחנות; הגלריה מוצגת בעמוד הספר.',
          fields: [
            {
              name: 'cover',
              type: 'upload',
              label: 'עטיפה',
              relationTo: 'media',
              admin: {
                components: { Cell: '/components/admin/CoverThumbnail#CoverThumbnail' },
              },
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'גלריה',
              labels: { singular: 'תמונה', plural: 'תמונות' },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  label: 'תמונה',
                  relationTo: 'media',
                  required: true,
                },
              ],
            },
            {
              name: 'colors',
              type: 'array',
              label: 'צבעים',
              labels: { singular: 'צבע', plural: 'צבעים' },
              admin: {
                description: 'לספר שיוצא בכמה צבעי כריכה (למשל הגדה חומה ולבנה). אותו מחיר לכולם; הלקוח בוחר צבע בעמוד הספר, והצבע נרשם בהזמנה. השאירו ריק לספר בצבע אחד.',
                // Each row is named by its swatch and colour, so closed rows still read clearly.
                initCollapsed: true,
                components: { RowLabel: '/components/admin/ColorRowLabel#ColorRowLabel' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      label: 'שם הצבע',
                      required: true,
                      // Not localized: a Payload write in a language the book has no
                      // text in saves nothing for an array row, so a per-language name
                      // would be blank on every page of a Hebrew-only book.
                      admin: { description: 'למשל: חום. אותו שם מוצג בכל השפות.' },
                    },
                    {
                      name: 'swatch',
                      type: 'text',
                      label: 'גוון',
                      required: true,
                      validate: validateSwatch,
                      admin: {
                        description: 'הגוון שמוצג ללקוח ליד שם הצבע.',
                        components: { Field: '/components/admin/SwatchField#SwatchField' },
                      },
                    },
                  ],
                },
                {
                  name: 'images',
                  type: 'array',
                  label: 'תמונות בצבע הזה',
                  labels: { singular: 'תמונה', plural: 'תמונות' },
                  admin: { description: 'התמונה הראשונה היא העטיפה שמוצגת כשהצבע נבחר. ללא תמונות יוצגו תמונות הספר הרגילות.' },
                  fields: [{ name: 'image', type: 'upload', label: 'תמונה', relationTo: 'media', required: true }],
                },
              ],
            },
          ],
        },
        {
          label: 'תיאור ודוגמא',
          description: 'התיאור נכתב לכל שפה בנפרד. לאנגלית ולצרפתית עוברים בטבלה שלמעלה או ב״תרגום״ שבראש העמוד.',
          fields: [
            {
              name: 'description',
              type: 'richText',
              label: 'תיאור',
              localized: true,
              // No fallback: a missing translation must read as absent, not
              // backfilled with Hebrew prose.
            },
            {
              name: 'previewPdf',
              type: 'upload',
              label: 'קובץ דוגמא (PDF)',
              relationTo: 'media',
              // The picker would otherwise offer every image on the site.
              filterOptions: { mimeType: { equals: 'application/pdf' } },
              admin: {
                description: 'כמה עמודים מהספר (או הספר כולו) לקריאה באתר. עד 10MB. כשהשדה מלא מופיע בעמוד הספר כפתור ״דוגמא מהספר״.',
              },
            },
            {
              name: 'lessonSeries',
              type: 'join',
              label: 'שיעורים על הספר',
              collection: 'series',
              on: 'relatedBooks',
              admin: {
                description: 'סדרות השיעורים שמוגדרות על הספר הזה. הקישור נקבע בעמוד השיעורים, ומופיע כאן לעיון.',
                defaultColumns: ['displayTitle', 'lessonCount'],
                allowCreate: false,
              },
            },
          ],
        },
        {
          label: 'מתקדם',
          description: 'שדות טכניים — נדרשים רק לעיתים רחוקות.',
          fields: [
            {
              name: 'urlSlug',
              type: 'text',
              label: 'כתובת קנונית (URL)',
              required: true,
              unique: true,
              hooks: {
                beforeValidate: [generateSlugFromTitle],
              },
              admin: {
                description: 'כתובת ה-URL הציבורית והיחידה של הספר, זהה בכל שפה. נוצרת אוטומטית מהכותרת; שינוי ידני אפשרי אך חייב להישאר ייחודי בכל הקטלוג.',
              },
            },
            {
              name: 'needsReview',
              type: 'checkbox',
              label: 'דורש בדיקה',
              defaultValue: false,
              admin: {
                description: 'סומן אוטומטית בייבוא הנתונים כשמשהו בספר זה לא היה ודאי. ראו את סיבות הבדיקה למטה.',
              },
            },
            {
              name: 'reviewReasons',
              type: 'select',
              label: 'סיבות לבדיקה',
              hasMany: true,
              options: REVIEW_REASONS,
            },
            {
              name: 'reviewNote',
              type: 'textarea',
              label: 'הערת בדיקה',
              admin: {
                description: 'למשל, כותרת הספר המקביל שההתאמה אליו לא הייתה ודאית.',
              },
            },
          ],
        },
      ],
    },
    {
      // Legacy, per-locale slug — kept for redirecting old locale-scoped URLs,
      // never read for routing any more (see urlSlug above). Import plumbing,
      // not something the son ever needs to fill in — not required, and out
      // of his way.
      // `unique: true` here is per-locale (Postgres enforces
      // UNIQUE(slug, _locale)), which is exactly the bug that made two books
      // collapse onto one cross-locale public URL — uniqueness for the
      // public URL is urlSlug's job now, not this field's.
      name: 'slug',
      type: 'text',
      label: 'כתובת ישנה (Slug, לכל שפה)',
      unique: true,
      localized: true,
      hooks: {
        beforeValidate: [generateSlugFromTitle],
      },
      admin: {
        hidden: true,
      },
    },
    {
      name: 'legacyUrls',
      type: 'array',
      label: 'כתובות ישנות',
      labels: { singular: 'כתובת ישנה', plural: 'כתובות ישנות' },
      admin: {
        hidden: true,
      },
      fields: [
        {
          name: 'url',
          type: 'text',
          label: 'כתובת',
          required: true,
        },
      ],
    },
    {
      name: 'importKey',
      type: 'text',
      label: 'מפתח ייבוא',
      unique: true,
      admin: {
        hidden: true,
      },
    },
    {
      // The one fact publishedAt must never be filled in with: when the
      // legacy-site import created this record. Audit trail, not editorial
      // content — set once at creation, never shown or edited.
      name: 'importedAt',
      type: 'date',
      label: 'תאריך יבוא',
      defaultValue: () => new Date().toISOString(),
      admin: {
        hidden: true,
      },
    },
  ],
}
