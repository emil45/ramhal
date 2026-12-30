import { cache } from 'react'

import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { inLanguages, languagesWritten } from '../../lib/admin/newsSummary.ts'
import { newsStatus } from '../../lib/admin/newsStatus.ts'

import type { DefaultServerCellComponentProps, Payload } from 'payload'
import type { Locale } from '../../lib/locale/locale.ts'

type NewsCollection = 'announcements' | 'events'

/** A list row holds the title in one language only. Read once for the whole list, not once for every row. */
const readLanguagesById = cache(async (payload: Payload, collection: NewsCollection): Promise<Map<number, Locale[]>> => {
  const { docs } = await payload.find({ collection, locale: 'all', select: { title: true }, pagination: false, depth: 0 })
  return new Map(docs.map((news) => [news.id, languagesWritten(news.title)]))
})

/** The "on the homepage" column of the announcements and events lists: whether it is there, and in which languages. */
export async function NewsStatusCell({ collectionSlug, payload, rowData }: DefaultServerCellComponentProps) {
  const collection = collectionSlug === 'events' ? 'events' : 'announcements'
  const status = newsStatus(collection === 'events' ? 'event' : 'announcement', rowData, new Date())
  const languages = status === 'noPicture' ? undefined : (await readLanguagesById(payload, collection)).get(rowData.id)
  return (
    <span className="news-status">
      <NewsStatusBadge status={status} />
      {languages && <span>{inLanguages(languages)}</span>}
    </span>
  )
}
