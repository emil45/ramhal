import { getCatalogueBooks } from '@/lib/books/booksData'
import { getRecordedSeriesSlugs } from '@/lib/courses/recordingsData'
import { DEFAULT_LOCALE } from '@/lib/locale/locale'
import { buildSitemap } from '@/lib/locale/sitemap'
import { readServerUrl } from '@/lib/platform/serverUrl'

import type { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The catalogue rather than every book, because it leaves out what is out of stock.
  const [books, recordedSeriesSlugs] = await Promise.all([getCatalogueBooks(DEFAULT_LOCALE), getRecordedSeriesSlugs()])
  return buildSitemap(readServerUrl(), { bookSlugs: books.map((book) => book.urlSlug), recordedSeriesSlugs })
}
