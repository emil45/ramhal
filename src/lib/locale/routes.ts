import type { Locale } from '@/lib/locale/locale'

// The word "book" in each locale's own language, used as the book-page path
// segment — Hebrew's is literally /ספר/<slug>. Adding a fourth locale means
// adding one entry here.
export const BOOK_SEGMENT: Record<Locale, string> = { he: 'ספר', en: 'book', fr: 'livre' }

// The catalogue's own path segment, plural of BOOK_SEGMENT — /ספרים,
// /en/books, /fr/livres. Uses the same
// [bookWord] dynamic segment the book-page route already matches on, so a
// fourth locale still only needs one entry here and one in BOOK_SEGMENT.
export const CATALOGUE_SEGMENT: Record<Locale, string> = { he: 'ספרים', en: 'books', fr: 'livres' }

/** Hebrew carries no prefix; every other locale is prefixed — see
 * src/middleware.ts, which rewrites the unprefixed request onto /he. */
export function localePath(locale: Locale, path: string): string {
  const suffix = path === '/' ? '' : path
  return locale === 'he' ? suffix || '/' : `/${locale}${suffix}`
}

export function bookPath(locale: Locale, slug: string): string {
  return localePath(locale, `/${BOOK_SEGMENT[locale]}/${slug}`)
}

export function cataloguePath(locale: Locale): string {
  return localePath(locale, `/${CATALOGUE_SEGMENT[locale]}`)
}

// The two stored pages the middleware shows at other addresses; nothing links to them.
export const EMPTY_CART_SEGMENT = 'empty-cart'
export const MISSING_PAGE_SEGMENT = 'missing-page'

const CART_SEGMENT = 'cart'
const CHECKOUT_SEGMENT = 'checkout'
const CHECKOUT_RETURN_SEGMENT = 'return'

const SHARED_PAGE_SEGMENTS = [
  'beit-ramhal', CART_SEGMENT, 'contact', 'courses', 'donate', 'press', 'privacy', 'questions-and-answers', 'rabbi-chriqui', 'ramhal',
  'recordings',
]

/** Switch language from the locale layout. Book slugs are shared across locales. */
export function localizedPagePath(current: Locale, target: Locale, segments: readonly string[]): string {
  const [rawSection, slug] = segments
  const section = rawSection ? decodeURIComponent(rawSection) : ''
  if (section === CATALOGUE_SEGMENT[current]) return cataloguePath(target)
  if (section === BOOK_SEGMENT[current] && slug) return bookPath(target, slug)
  if (section === EMPTY_CART_SEGMENT) return cartPath(target)
  if (segments.length === 1 && SHARED_PAGE_SEGMENTS.includes(section)) return localePath(target, `/${section}`)
  // Recorded series are one language each and shared by every site, so the same address works in all three.
  const seriesSlug = segments[2]
  if (section === RECORDINGS_SEGMENT && slug === RECORDED_SERIES_SEGMENT && seriesSlug) {
    return recordedSeriesPath(target, seriesSlug)
  }
  return localePath(target, '/')
}

// Pages of one visitor's order. Each is followed by the order's own token or reference.
const ORDER_SECTIONS = ['order', 'mock-payment']

/** Whether a page could exist at this path inside a locale. A book or a series that does not exist still passes: only the database knows. */
export function isPossiblePage(locale: Locale, segments: readonly string[]): boolean {
  const [section, second] = segments
  if (section === undefined) return true
  if (segments.length === 1) return [...SHARED_PAGE_SEGMENTS, CHECKOUT_SEGMENT, CATALOGUE_SEGMENT[locale]].includes(section)
  if (segments.length === 2) return [...ORDER_SECTIONS, BOOK_SEGMENT[locale]].includes(section)
  if (segments.length === 3) {
    return (
      (section === RECORDINGS_SEGMENT && second === RECORDED_SERIES_SEGMENT) ||
      (section === CHECKOUT_SEGMENT && second === CHECKOUT_RETURN_SEGMENT)
    )
  }
  return false
}

export function cartPath(locale: Locale): string {
  return localePath(locale, `/${CART_SEGMENT}`)
}

export function coursesPath(locale: Locale): string {
  return localePath(locale, '/courses')
}

const RECORDINGS_SEGMENT = 'recordings'
// A series sits one level further down than a book (/recordings/series/<slug>,
// not /recordings/<slug>): at the book page's depth, Next resolved a series with
// a Hebrew slug to the book route [bookWord]/[slug] and answered 404.
const RECORDED_SERIES_SEGMENT = 'series'

export function recordingsPath(locale: Locale): string {
  return localePath(locale, `/${RECORDINGS_SEGMENT}`)
}

export function recordedSeriesPath(locale: Locale, slug: string): string {
  return localePath(locale, `/${RECORDINGS_SEGMENT}/${RECORDED_SERIES_SEGMENT}/${slug}`)
}

export function contactPath(locale: Locale): string {
  return localePath(locale, '/contact')
}

export function donatePath(locale: Locale): string {
  return localePath(locale, '/donate')
}

export function questionsPath(locale: Locale): string {
  return localePath(locale, '/questions-and-answers')
}

/** The pages from the cart to the receipt, where nothing should distract from paying. */
const PURCHASE_SEGMENTS = ['cart', 'checkout', 'mock-payment', 'order']

export function isPurchaseSection(section: string | undefined): boolean {
  return section !== undefined && PURCHASE_SEGMENTS.includes(section)
}
