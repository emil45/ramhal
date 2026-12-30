import type { Locale } from '@/lib/locale/locale'

export type PathInLocale = (locale: Locale) => string

/** The same page's address in every language. */
function languageAddresses(pathIn: PathInLocale): Record<Locale, string> {
  return { he: pathIn('he'), en: pathIn('en'), fr: pathIn('fr') }
}

/**
 * Tells a search engine which address of a page is the main one, and where its
 * other languages are. The site answers on several hosts, and without this each
 * would count as a copy. The addresses are paths, which Next.js completes with
 * the layout's `metadataBase`, SERVER_URL.
 *
 * Every page states its own: in the layout, one page's address would be
 * inherited by all the others.
 */
export function pageAddresses(locale: Locale, pathIn: PathInLocale) {
  return { canonical: pathIn(locale), languages: languageAddresses(pathIn) }
}
