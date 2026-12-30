import { LOCALES } from '@/lib/locale/locale'
import {
  bookPath,
  cataloguePath,
  contactPath,
  coursesPath,
  donatePath,
  localePath,
  questionsPath,
  recordedSeriesPath,
  recordingsPath,
} from '@/lib/locale/routes'

import type { MetadataRoute } from 'next'
import type { Locale } from '@/lib/locale/locale'
import type { PathInLocale } from '@/lib/locale/pageAddresses'

const CONTENT_PAGES: PathInLocale[] = [
  (locale) => localePath(locale, '/'),
  cataloguePath,
  coursesPath,
  recordingsPath,
  questionsPath,
  (locale) => localePath(locale, '/ramhal'),
  (locale) => localePath(locale, '/rabbi-chriqui'),
  (locale) => localePath(locale, '/beit-ramhal'),
  donatePath,
  contactPath,
  (locale) => localePath(locale, '/privacy'),
]

/** Pages that belong to one visitor or to the institute's staff, and say nothing to a search engine. */
const PRIVATE_SECTIONS = ['/cart', '/checkout', '/order', '/mock-payment']
const ADMIN_PATH = '/admin'

type SitemapContent = { bookSlugs: string[]; recordedSeriesSlugs: string[] }

/** Every public page once per language, each naming its other languages so that a search engine offers a visitor their own. */
export function buildSitemap(serverUrl: string, { bookSlugs, recordedSeriesSlugs }: SitemapContent): MetadataRoute.Sitemap {
  const pages: PathInLocale[] = [
    ...CONTENT_PAGES,
    ...bookSlugs.map((slug) => (locale: Locale) => bookPath(locale, slug)),
    ...recordedSeriesSlugs.map((slug) => (locale: Locale) => recordedSeriesPath(locale, slug)),
  ]

  return pages.flatMap((pathIn) => {
    // `URL` percent-encodes Hebrew, which the sitemap format requires.
    const addressIn = (locale: Locale) => new URL(pathIn(locale), serverUrl).href
    const languages = Object.fromEntries(LOCALES.map((locale) => [locale, addressIn(locale)]))
    return LOCALES.map((locale) => ({ url: addressIn(locale), alternates: { languages } }))
  })
}

export function buildRobots(serverUrl: string): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [ADMIN_PATH, ...LOCALES.flatMap((locale) => PRIVATE_SECTIONS.map((section) => localePath(locale, section)))],
    },
    sitemap: `${serverUrl}/sitemap.xml`,
  }
}
