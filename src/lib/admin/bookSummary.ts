import { bookCoverUrl } from './bookCovers.ts'
import { BOOK_LANGUAGES, isInLanguage } from '../books/bookLanguages.ts'
import { bookPrices } from '../shop/bookPrices.ts'
import { formatPrice } from '../shop/price.ts'
import { LOCALES } from '../locale/locale.ts'
import { bookPath } from '../locale/routes.ts'
import { firstLocalizedText, hasWrittenText, isRecord, LANGUAGE_NAMES, readLocalized, readRecords, readText } from './readDocument.ts'

import type { Currency } from '../shop/currency.ts'
import type { ExchangeRates } from '../shop/exchangeRates.ts'
import type { Locale } from '../locale/locale.ts'

export type BookSummaryPrice = { currency: Currency; price: string; priceBeforeSale: string | null }

/** How the book reads in one of the site's languages. */
export type BookSummaryLanguage = {
  locale: Locale
  label: string
  title: string
  hasDescription: boolean
  sitePath: string | null
}

/** A book as whoever looks after the catalogue reads it: what it is, what it costs, and what is still missing. */
export type BookSummary = {
  coverUrl: string | null
  title: string
  subtitle: string
  creatorCredit: string
  bookLanguage: string
  shopPlacement: string
  category: string
  publisher: string
  prices: BookSummaryPrice[]
  isOnSale: boolean
  inStock: boolean
  markedNew: boolean
  featuredOnHomepage: boolean
  needsReview: boolean
  colours: { name: string; swatch: string }[]
  imageCount: number
  samplePdfUrl: string | null
  languages: BookSummaryLanguage[]
  missing: string[]
}

const INSTITUTE_NAME = 'מכון רמח״ל'

function readNumber(value: unknown): number | null {
  return typeof value === 'number' ? value : null
}

function readPrices(book: Record<string, unknown>, rates: ExchangeRates): BookSummaryPrice[] {
  const shekels = { price: readNumber(book.price), priceBeforeSale: readNumber(book.priceBeforeSale) }
  return bookPrices(shekels, rates).map(({ currency, amount, compareAtAmount }) => ({
    currency,
    price: formatPrice(amount, currency, 'he'),
    priceBeforeSale: compareAtAmount !== null && compareAtAmount > amount ? formatPrice(compareAtAmount, currency, 'he') : null,
  }))
}

/**
 * Where the Hebrew shop, the one the editor looks at, shows the book. The shop
 * opens on books in its own language, so a French book just saved can look as
 * if it never reached the site.
 */
function describeShopPlacement(inStock: boolean, bookLanguage: string): string {
  if (!inStock) return 'מוסתר מהחנות, כי הוא לא מסומן ׳במלאי׳'
  if (isInLanguage(bookLanguage, 'he')) return 'מופיע מיד כשנכנסים לחנות בעברית'
  const alsoOpensOnFrench = isInLanguage(bookLanguage, 'fr') ? 'מופיע מיד בחנות בצרפתית. ' : ''
  return `${alsoOpensOnFrench}בחנות בעברית רואים אותו אחרי שבוחרים ׳כל השפות׳ בסינון ׳שפת החיבור׳`
}

/**
 * Reads a book fetched with every language at once (`locale=all`) and its
 * pictures populated (`depth=1`), with the shop's exchange rates, into the summary at the top of its admin
 * page. Anything missing reads as empty rather than throwing, because a book
 * imported from the old site may lack almost anything.
 */
export function summariseBook(values: unknown, rates: ExchangeRates): BookSummary {
  const book = isRecord(values) ? values : {}
  const urlSlug = readText(book.urlSlug)
  const gallery = readRecords(book.gallery)
  const coverUrl = bookCoverUrl(book, 'card')
  const category = isRecord(book.category) ? firstLocalizedText(book.category.title) || readText(book.category.title) : ''
  const fromInstitute = book.fromInstitute !== false
  const publisherName = firstLocalizedText(book.publisherName)
  const prices = readPrices(book, rates)

  const languages = LOCALES.map((locale) => ({
    locale,
    label: LANGUAGE_NAMES[locale],
    title: readText(readLocalized(book.title, locale)),
    hasDescription: hasWrittenText(readLocalized(book.description, locale)),
    sitePath: urlSlug ? bookPath(locale, urlSlug) : null,
  }))

  const inStock = book.inStock !== false

  const missing: string[] = []
  if (!coverUrl) missing.push('אין תמונת עטיפה')
  for (const language of languages) {
    if (language.title && !language.hasDescription) missing.push(`אין תיאור ב${language.label}`)
  }

  return {
    coverUrl,
    title: firstLocalizedText(book.title),
    subtitle: firstLocalizedText(book.subtitle),
    creatorCredit: firstLocalizedText(book.creatorCredit),
    bookLanguage: BOOK_LANGUAGES.find((option) => option.value === book.bookLanguage)?.label ?? '',
    shopPlacement: describeShopPlacement(inStock, readText(book.bookLanguage)),
    category,
    publisher: fromInstitute ? (publisherName ? `${INSTITUTE_NAME} ו${publisherName}` : INSTITUTE_NAME) : publisherName || 'הוצאה אחרת',
    prices,
    isOnSale: prices.some((price) => price.priceBeforeSale !== null),
    inStock,
    markedNew: book.markedNew === true,
    featuredOnHomepage: book.featuredOnHomepage === true,
    needsReview: book.needsReview === true,
    colours: readRecords(book.colors).map((row) => ({ name: readText(row.name), swatch: readText(row.swatch) })),
    imageCount: (coverUrl && isRecord(book.cover) ? 1 : 0) + gallery.length,
    samplePdfUrl: isRecord(book.previewPdf) ? readText(book.previewPdf.url) || null : null,
    languages,
    missing,
  }
}
