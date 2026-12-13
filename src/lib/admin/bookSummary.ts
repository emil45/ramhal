import { BOOK_LANGUAGES } from '../books/bookLanguages.ts'
import { CURRENCIES } from '../shop/currency.ts'
import { formatPrice } from '../shop/price.ts'
import { LOCALES } from '../locale/locale.ts'
import { bookPath } from '../locale/routes.ts'

import type { Currency } from '../shop/currency.ts'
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

// The admin is Hebrew-only, so each site language is named in Hebrew, not in its own script.
const LANGUAGE_NAMES: Record<Locale, string> = { he: 'עברית', en: 'אנגלית', fr: 'צרפתית' }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function readRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : []
}

/** A localized field read with `locale=all` is an object keyed by locale. */
function readLocalized(value: unknown, locale: Locale): unknown {
  return isRecord(value) ? value[locale] : undefined
}

/** The first language that has the text, Hebrew first, as the admin's own title does. */
function firstLocalizedText(value: unknown): string {
  for (const locale of LOCALES) {
    const text = readText(readLocalized(value, locale))
    if (text) return text
  }
  return ''
}

function mediaUrl(media: unknown): string | null {
  if (!isRecord(media)) return null
  const sizes = isRecord(media.sizes) ? media.sizes : {}
  const card = isRecord(sizes.card) ? readText(sizes.card.url) : ''
  return card || readText(media.url) || null
}

/** Rich text counts as written once any of its text nodes holds a visible character. */
export function hasWrittenText(node: unknown): boolean {
  if (!isRecord(node)) return false
  if (readText(node.text)) return true
  const children = isRecord(node.root) ? [node.root] : Array.isArray(node.children) ? node.children : []
  return children.some(hasWrittenText)
}

function readPrices(values: unknown): BookSummaryPrice[] {
  return readRecords(values).flatMap((row) => {
    const currency = CURRENCIES.find((option) => option === row.currency)
    if (!currency || typeof row.amount !== 'number') return []
    const before = typeof row.compareAtAmount === 'number' && row.compareAtAmount > row.amount ? row.compareAtAmount : null
    return [
      {
        currency,
        price: formatPrice(row.amount, currency, 'he'),
        priceBeforeSale: before === null ? null : formatPrice(before, currency, 'he'),
      },
    ]
  })
}

/**
 * Reads a book fetched with every language at once (`locale=all`) and its
 * pictures populated (`depth=1`) into the summary at the top of its admin
 * page. Anything missing reads as empty rather than throwing, because a book
 * imported from the old site may lack almost anything.
 */
export function summariseBook(values: unknown): BookSummary {
  const book = isRecord(values) ? values : {}
  const urlSlug = readText(book.urlSlug)
  const gallery = readRecords(book.gallery)
  const coverUrl = mediaUrl(book.cover) ?? gallery.map((row) => mediaUrl(row.image)).find((url) => url !== null) ?? null
  const category = isRecord(book.category) ? firstLocalizedText(book.category.title) || readText(book.category.title) : ''
  const fromInstitute = book.fromInstitute !== false
  const publisherName = firstLocalizedText(book.publisherName)
  const prices = readPrices(book.prices)

  const languages = LOCALES.map((locale) => ({
    locale,
    label: LANGUAGE_NAMES[locale],
    title: readText(readLocalized(book.title, locale)),
    hasDescription: hasWrittenText(readLocalized(book.description, locale)),
    sitePath: urlSlug ? bookPath(locale, urlSlug) : null,
  }))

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
    category,
    publisher: fromInstitute ? (publisherName ? `${INSTITUTE_NAME} ו${publisherName}` : INSTITUTE_NAME) : publisherName || 'הוצאה אחרת',
    prices,
    isOnSale: prices.some((price) => price.priceBeforeSale !== null),
    inStock: book.inStock !== false,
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
