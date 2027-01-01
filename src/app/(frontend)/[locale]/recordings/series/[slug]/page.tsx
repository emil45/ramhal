import { ChevronLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { CoverImage } from '@/components/storefront/CoverImage'
import { RecordingPlayer } from '@/components/storefront/RecordingPlayer'
import { getCatalogueBooks } from '@/lib/books/booksData'
import { editionForLocale } from '@/lib/courses/courses'
import { describeSeries } from '@/lib/courses/recordings'
import { getRecordedSeriesBySlug, getRecordedSeriesSlugs } from '@/lib/courses/recordingsData'
import { isLocale, LOCALES } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { bookPath, recordedSeriesPath, recordingsPath } from '@/lib/locale/routes'

export async function generateStaticParams() {
  const slugs = await getRecordedSeriesSlugs()
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/recordings/series/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const found = await getRecordedSeriesBySlug(decodeURIComponent(slug))
  if (!found) return {}
  const dict = getDictionary(locale)
  return {
    title: `${found.series.title} · ${dict.recordings.title}`,
    description: `${found.series.title} · ${dict.recordings.teacher} · ${dict.recordings.topics[found.series.topic]} · ${describeSeries(found.series, dict.recordings)}. ${dict.recordings.lead}`,
    alternates: pageAddresses(locale, (target) => recordedSeriesPath(target, found.series.slug)),
  }
}

export default async function RecordedSeriesPage({ params }: PageProps<'/[locale]/recordings/series/[slug]'>) {
  const rawParams = await params
  const locale = rawParams.locale
  // Next does not decode a non-ASCII dynamic segment; see the book page.
  const slug = decodeURIComponent(rawParams.slug)
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const [found, books] = await Promise.all([getRecordedSeriesBySlug(slug), getCatalogueBooks(locale)])
  if (!found) notFound()
  const { series, bookIds, lessons } = found
  const booksById = new Map(books.map((book) => [book.id, book]))
  const book = editionForLocale(
    bookIds.flatMap((bookId) => booksById.get(bookId) ?? []),
    locale,
  )

  return (
    <article>
      <section className="editorial-hero editorial-hero-study">
        <div className="page-container flex flex-col items-start gap-4">
          <Link href={recordingsPath(locale)} className="text-link">
            <ChevronLeft className="size-4 ltr:-scale-x-100" aria-hidden />
            {dict.recordings.allRecordings}
          </Link>
          <p className="eyebrow">
            {dict.recordings.topics[series.topic]} · {dict.recordings.teacher}
          </p>
          <h1 className="type-display" lang={series.language}>
            {series.title}
          </h1>
          <p className="text-lg text-muted-foreground">{describeSeries(series, dict.recordings)}</p>
          {book ? (
            <Link href={bookPath(locale, book.urlSlug)} className="group/cover flex items-center gap-3">
              <span className="w-10 shrink-0">
                <CoverImage
                  book={{ bookLanguage: book.bookLanguage, categorySlug: book.category?.slug }}
                  cover={typeof book.cover === 'object' ? book.cover : null}
                  sizes="40px"
                  title={book.displayTitle}
                />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-muted-foreground">{dict.recordings.bookInStore}</span>
                <span className="line-clamp-2 text-base font-medium text-teal">{book.displayTitle}</span>
              </span>
            </Link>
          ) : null}
        </div>
      </section>
      <section className="page-container section-space">
        {lessons.length > 0 ? (
          <RecordingPlayer lessons={lessons} lessonLanguage={series.language} locale={locale} seriesTitle={series.title} />
        ) : (
          <p className="text-muted-foreground">{dict.recordings.emptySeries}</p>
        )}
      </section>
    </article>
  )
}
