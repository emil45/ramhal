import { cache } from 'react'

import { summariseNews } from '../../lib/admin/newsSummary.ts'

import type { DefaultServerCellComponentProps, Payload } from 'payload'
import type { NewsSummary } from '../../lib/admin/newsSummary.ts'

type NewsCollection = 'announcements' | 'events'

const readSummariesById = cache(async (payload: Payload, collection: NewsCollection): Promise<Map<number, NewsSummary>> => {
  const { docs } = await payload.find({
    collection,
    locale: 'all',
    select: { title: true, artwork: true, image: true, startsAt: true },
    pagination: false,
    depth: 0,
  })
  const now = new Date()
  return new Map(docs.map((news) => [news.id, summariseNews(collection === 'events' ? 'event' : 'announcement', news, now)]))
})

/**
 * The summary of one row of the announcements or events list. A row itself
 * holds one language only, so every language is read here, once for the whole
 * list and for all its columns.
 */
export async function readNewsRow({ collectionSlug, payload, rowData }: DefaultServerCellComponentProps): Promise<NewsSummary | undefined> {
  const summaries = await readSummariesById(payload, collectionSlug === 'events' ? 'events' : 'announcements')
  return summaries.get(rowData.id)
}
