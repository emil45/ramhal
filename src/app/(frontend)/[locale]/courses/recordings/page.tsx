import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { SectionHeading } from '@/components/storefront/SectionHeading'
import { describeSeries, shelveRecordedSeries } from '@/lib/courses/recordings'
import { getRecordedSeries } from '@/lib/courses/recordingsData'
import { isLocale } from '@/lib/locale/locale'
import { recordedSeriesPath } from '@/lib/locale/routes'

export async function generateMetadata({ params }: PageProps<'/[locale]/courses/recordings'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return { title: dict.recordings.title, description: dict.recordings.lead }
}

export default async function RecordingsPage({ params }: PageProps<'/[locale]/courses/recordings'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const shelves = shelveRecordedSeries(await getRecordedSeries(), locale)

  return (
    <article>
      <section className="editorial-hero editorial-hero-study">
        <div className="page-container flex flex-col items-start gap-5">
          <p className="eyebrow">{dict.recordings.eyebrow}</p>
          <h1 className="type-display">{dict.recordings.title}</h1>
          <p className="max-w-2xl text-xl leading-relaxed text-muted-foreground">{dict.recordings.lead}</p>
        </div>
      </section>
      {shelves.map((shelf) => (
        <section key={shelf.language} className="page-container section-space">
          <SectionHeading eyebrow={dict.recordings.teacher}>{dict.recordings.languageTitle[shelf.language]}</SectionHeading>
          <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
            {shelf.groups.map((group) => (
              <div key={group.topic}>
                <h3 className="type-subheading mb-3">{dict.recordings.topics[group.topic]}</h3>
                <ul className="recording-series-list">
                  {group.series.map((series) => (
                    <li key={series.id}>
                      <Link href={recordedSeriesPath(locale, series.slug)} className="recording-series-link">
                        <span className="recording-series-title type-heading" lang={series.language}>
                          {series.title}
                        </span>
                        <span className="recording-series-meta">{describeSeries(series, dict.recordings)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </article>
  )
}
