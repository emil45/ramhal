import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { totalKnownSeconds } from '@/lib/courses/recordings'
import type { RecordedLesson, RecordedSeriesSummary } from '@/lib/courses/recordings'
import type { RecordingSeries } from '@/payload-types'

// The order field Payload adds to Recordings for the series' orderable join.
const LESSON_ORDER_FIELD = '_recordings_recordings_order'

function bookIdsOf(series: RecordingSeries): number[] {
  return (series.relatedBooks ?? []).map((book) => (typeof book === 'number' ? book : book.id))
}

/** Every recorded series in the editor's order, with its lesson count and total length. */
export async function getRecordedSeries(): Promise<RecordedSeriesSummary[]> {
  const payload = await getPayload({ config })
  const [{ docs: seriesDocs }, { docs: lessons }] = await Promise.all([
    payload.find({
      collection: 'recording-series',
      depth: 0,
      pagination: false,
      sort: '_order',
      joins: { recordings: false },
    }),
    payload.find({
      collection: 'recordings',
      depth: 0,
      pagination: false,
      select: { series: true, durationSeconds: true },
    }),
  ])

  return seriesDocs.map((series) => {
    const durations = lessons
      .filter((lesson) => (typeof lesson.series === 'number' ? lesson.series : lesson.series.id) === series.id)
      .map((lesson) => lesson.durationSeconds)
    return {
      id: series.id,
      title: series.title,
      slug: series.slug,
      language: series.language,
      topic: series.topic,
      lessonCount: durations.length,
      totalSeconds: totalKnownSeconds(durations),
    }
  })
}

export async function getRecordedSeriesSlugs(): Promise<string[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'recording-series',
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  return docs.map((series) => series.slug)
}

/** One series with its lessons in teaching order, or null when the slug is unknown. */
export async function getRecordedSeriesBySlug(
  slug: string,
): Promise<{ series: RecordedSeriesSummary; bookIds: number[]; lessons: RecordedLesson[] } | null> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'recording-series',
    depth: 0,
    limit: 1,
    where: { slug: { equals: slug } },
    joins: { recordings: false },
  })
  const series = docs[0]
  if (!series) return null

  const { docs: lessonDocs } = await payload.find({
    collection: 'recordings',
    depth: 0,
    pagination: false,
    sort: LESSON_ORDER_FIELD,
    where: { series: { equals: series.id } },
  })
  const lessons = lessonDocs.flatMap((lesson) =>
    lesson.url ? [{ id: lesson.id, title: lesson.title, url: lesson.url, durationSeconds: lesson.durationSeconds ?? null }] : [],
  )

  return {
    series: {
      id: series.id,
      title: series.title,
      slug: series.slug,
      language: series.language,
      topic: series.topic,
      lessonCount: lessons.length,
      totalSeconds: totalKnownSeconds(lessons.map((lesson) => lesson.durationSeconds)),
    },
    bookIds: bookIdsOf(series),
    lessons,
  }
}

/** The recorded series that teach one book, for the listening link on its page. */
export async function getRecordedSeriesForBook(
  bookId: number,
): Promise<{ title: string; slug: string; language: RecordedSeriesSummary['language'] }[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'recording-series',
    depth: 0,
    pagination: false,
    sort: '_order',
    where: { relatedBooks: { equals: bookId } },
    select: { title: true, slug: true, language: true },
  })
  return docs.map((series) => ({ title: series.title, slug: series.slug, language: series.language }))
}
