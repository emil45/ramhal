import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { RecordedSeriesBrowser } from '@/components/storefront/RecordedSeriesBrowser'
import { shelveRecordedSeries } from '@/lib/courses/recordings'
import { getRecordedSeries } from '@/lib/courses/recordingsData'
import { isLocale } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { recordingsPath } from '@/lib/locale/routes'

export async function generateMetadata({ params }: PageProps<'/[locale]/recordings'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return {
    title: dict.recordings.title,
    description: dict.recordings.lead,
    alternates: pageAddresses(locale, recordingsPath),
  }
}

export default async function RecordingsPage({ params }: PageProps<'/[locale]/recordings'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const shelves = shelveRecordedSeries(await getRecordedSeries(), locale)

  return (
    <article>
      {/* A compact header, as on the catalogue: this page is for browsing, and on a
          phone the language choice should be on the first screen. */}
      <header className="border-b border-border bg-paper-quiet">
        <div className="page-container flex flex-col items-start gap-2 py-6 sm:py-8">
          <p className="eyebrow">{dict.recordings.teacher}</p>
          <h1 className="type-title">{dict.recordings.title}</h1>
          <p className="max-w-2xl text-base text-pretty text-muted-foreground">{dict.recordings.lead}</p>
        </div>
      </header>
      <RecordedSeriesBrowser shelves={shelves} locale={locale} />
    </article>
  )
}
