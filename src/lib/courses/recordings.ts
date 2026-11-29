import { RECORDING_TOPICS } from '@/lib/courses/recordingOptions'

import type { RecordingLanguage, RecordingTopic } from '@/lib/courses/recordingOptions'
import type { Locale } from '@/lib/locale/locale'

/** A recorded series as the list of series shows it. */
export type RecordedSeriesSummary = {
  id: number
  title: string
  slug: string
  language: RecordingLanguage
  topic: RecordingTopic
  lessonCount: number
  /** Only the lessons whose length is known; null when none is. */
  totalSeconds: number | null
}

/** One lesson as the player plays it. */
export type RecordedLesson = {
  id: number
  title: string
  url: string
  durationSeconds: number | null
}

export type TopicGroup = { topic: RecordingTopic; series: RecordedSeriesSummary[] }

export type LanguageShelf = { language: RecordingLanguage; groups: TopicGroup[] }

const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 3600

/** The recordings a visitor reads most naturally come first: French on /fr, Hebrew elsewhere. */
export function preferredRecordingLanguage(locale: Locale): RecordingLanguage {
  return locale === 'fr' ? 'fr' : 'he'
}

/**
 * Splits the series by language, the visitor's own language first, and within
 * each language into topic groups in the fixed topic order. The editor's order
 * is kept inside each group. Empty languages and topics are left out.
 */
export function shelveRecordedSeries(series: readonly RecordedSeriesSummary[], locale: Locale): LanguageShelf[] {
  const preferred = preferredRecordingLanguage(locale)
  const languages: RecordingLanguage[] = preferred === 'he' ? ['he', 'fr'] : ['fr', 'he']

  return languages.flatMap((language) => {
    const groups = RECORDING_TOPICS.flatMap(({ value: topic }) => {
      const inTopic = series.filter((entry) => entry.language === language && entry.topic === topic)
      return inTopic.length > 0 ? [{ topic, series: inTopic }] : []
    })
    return groups.length > 0 ? [{ language, groups }] : []
  })
}

/** Adds up the lengths that are known. A lesson with no recorded length is not guessed at. */
export function totalKnownSeconds(durations: readonly (number | null | undefined)[]): number | null {
  const known = durations.filter((duration): duration is number => typeof duration === 'number')
  return known.length > 0 ? known.reduce((sum, duration) => sum + duration, 0) : null
}

/** A player's clock: "4:05", "58:10", "1:02:05". */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / SECONDS_PER_HOUR)
  const minutes = Math.floor((seconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE)
  const remainder = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
  if (hours === 0) return `${minutes}:${remainder}`
  return `${hours}:${String(minutes).padStart(2, '0')}:${remainder}`
}

/** A series' length rounded for reading, in whole hours once it passes one: { hours: 12 } or { minutes: 45 }. */
export function roundedLength(totalSeconds: number): { hours: number } | { minutes: number } {
  if (totalSeconds >= SECONDS_PER_HOUR) return { hours: Math.round(totalSeconds / SECONDS_PER_HOUR) }
  return { minutes: Math.max(1, Math.round(totalSeconds / SECONDS_PER_MINUTE)) }
}

export type SeriesDescriptionLabels = {
  lessonCount: (count: number) => string
  hours: (count: number) => string
  minutes: (count: number) => string
}

/** "12 שיעורים · כ־9 שעות": the count, and the length when any lesson's length is known. */
export function describeSeries(
  series: Pick<RecordedSeriesSummary, 'lessonCount' | 'totalSeconds'>,
  labels: SeriesDescriptionLabels,
): string {
  const parts = [labels.lessonCount(series.lessonCount)]
  if (series.totalSeconds !== null) {
    const length = roundedLength(series.totalSeconds)
    parts.push('hours' in length ? labels.hours(length.hours) : labels.minutes(length.minutes))
  }
  return parts.join(' · ')
}
