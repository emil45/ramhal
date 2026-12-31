import { DEFAULT_LOCALE, isLocale } from '@/lib/locale/locale'
import { cartPath, EMPTY_CART_SEGMENT, isPossiblePage, MISSING_PAGE_SEGMENT } from '@/lib/locale/routes'

import type { Locale } from '@/lib/locale/locale'

type VisitorAddress = { locale: Locale; segments: string[] }

/** The language and the decoded path of an address as a visitor types it. Null when its percent-encoding is malformed. */
function readAddress(pathname: string): VisitorAddress | null {
  let segments: string[]
  try {
    segments = pathname.split('/').filter(Boolean).map(decodeURIComponent)
  } catch {
    // Visitor-supplied input: no page has a malformed address.
    return null
  }
  const [first, ...rest] = segments
  // Hebrew has no prefix, so /he/... is not an address of the site.
  if (first !== undefined && first !== DEFAULT_LOCALE && isLocale(first)) return { locale: first, segments: rest }
  return { locale: DEFAULT_LOCALE, segments }
}

/**
 * The stored page that answers this address without the database, as a path under app/(frontend)/[locale]:
 * the shared not-found page when no page can have the address, the shared empty cart for a visitor without a
 * cart. Null when the address has a page of its own to show.
 */
export function storedPageFor(pathname: string, hasCart: boolean): string | null {
  const address = readAddress(pathname)
  if (!address) return `/${DEFAULT_LOCALE}/${MISSING_PAGE_SEGMENT}`

  const { locale, segments } = address
  if (!isPossiblePage(locale, segments)) return `/${locale}/${MISSING_PAGE_SEGMENT}`
  if (!hasCart && pathname === cartPath(locale)) return `/${locale}/${EMPTY_CART_SEGMENT}`
  return null
}
