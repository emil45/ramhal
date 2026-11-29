import { slugify } from '@/lib/content/slugify'

import type { RecordingLanguage, RecordingTopic } from '@/lib/courses/recordingOptions'

// The old site's MP3 archive is a tree of folders: language / topic / series,
// sometimes with deeper folders inside a series, sometimes with lessons lying
// directly in a topic folder. These rules turn that tree into series and lessons.

/** The archive's root, as its listing pages name it. */
export const LEGACY_ARCHIVE_ROOT = 'ramchal/Recorded Lectures---שיעורים מוקלטים---Cours enregistres/'

const LANGUAGE_FOLDERS: Record<string, RecordingLanguage> = { עברית: 'he', FRANCAIS: 'fr' }

const TOPIC_FOLDERS: Record<string, RecordingTopic> = {
  ספרים: 'books',
  חגים: 'festivals',
  'נושאים כלליים': 'themes',
  'ANCIENS COURS': 'books',
  'COURS SUR LIVRES': 'books',
  KABBALE: 'themes',
  'LES FETES': 'festivals',
  MEDITATION: 'meditation',
  'THEMES GENERAUX': 'themes',
}

/** Speech stays clear at this rate in mono; a source already at or under it is kept as it is. */
export const SPEECH_BITRATE_KBPS = 48

export type LegacySeriesPlan = {
  /** The folder the series came from, relative to the archive root; its identity across runs. */
  folder: string
  title: string
  slug: string
  language: RecordingLanguage
  topic: RecordingTopic
  /** True when the folder name did not map to a known topic and the editor should check it. */
  topicGuessed: boolean
}

/** One converted file, as the conversion records it and the import reads it. */
export type RecordingManifestEntry = {
  legacyPath: string
  /** The converted file, relative to the conversion's output folder. */
  file: string
  durationSeconds: number
  sourceBitrateKbps: number
  sourceChannels: number
  reencoded: boolean
}

export type LegacyLessonPlan = {
  /** The file's path relative to the archive root; its identity across runs. */
  legacyPath: string
  seriesFolder: string
  title: string
}

function collapseSpaces(text: string): string {
  return text.replace(/[\s_]+/g, ' ').trim()
}

/**
 * The old French folders are written in capitals, which reads as shouting on
 * the new site. Sentence case is a better start; the editor can restore a capital
 * a proper noun needs. Hebrew has no case and passes through unchanged.
 */
export function readableTitle(name: string): string {
  const clean = collapseSpaces(name)
  const letters = clean.replace(/[^\p{L}]/gu, '')
  const isAllCapitals = letters.length > 0 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()
  if (!isAllCapitals) return clean
  const lower = clean.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/**
 * The series a file belongs to: the folder under its topic folder, so deeper
 * folders (a book taught in parts א, ב, ג) stay one series. A file lying directly
 * in a topic folder belongs to a series named after the topic folder itself.
 * Null for a path outside the language/topic layout.
 */
export function seriesForFile(legacyPath: string): LegacySeriesPlan | null {
  const segments = legacyPath.split('/').filter(Boolean)
  const [languageFolder, topicFolder, seriesFolder] = segments
  const language = languageFolder ? LANGUAGE_FOLDERS[languageFolder] : undefined
  if (!language || !topicFolder || segments.length < 3) return null

  const fileIsInTopicFolder = segments.length === 3
  const folderSegments = fileIsInTopicFolder ? [languageFolder, topicFolder] : [languageFolder, topicFolder, seriesFolder]
  const name = fileIsInTopicFolder ? topicFolder : (seriesFolder ?? topicFolder)
  const knownTopic = TOPIC_FOLDERS[topicFolder]
  const title = readableTitle(name)

  return {
    folder: `${folderSegments.join('/')}/`,
    title,
    slug: `${language}-${slugify(title)}`,
    language,
    topic: knownTopic ?? 'themes',
    topicGuessed: knownTopic === undefined,
  }
}

/**
 * A lesson's title from its file name. Inside a series' sub-folder the folder
 * name leads, because files in different parts are often named alike ("שיעור 1").
 */
export function lessonForFile(legacyPath: string, series: LegacySeriesPlan): LegacyLessonPlan {
  const inside = legacyPath.slice(series.folder.length)
  const parts = inside.split('/').filter(Boolean)
  const fileName = parts.pop() ?? inside
  const name = readableTitle(fileName.replace(/\.mp3$/i, ''))
  const title = parts.length > 0 ? `${parts.map(readableTitle).join(' · ')} · ${name}` : name
  return { legacyPath, seriesFolder: series.folder, title }
}

const naturalOrder = new Intl.Collator(['he', 'fr'], { numeric: true, sensitivity: 'base' })

/** Teaching order as the old archive implied it: by path, with numbers compared as numbers. */
export function compareLegacyPaths(first: string, second: string): number {
  return naturalOrder.compare(first, second)
}

/** Whether a source file is larger than speech needs and should be re-encoded. */
export function needsReencoding(source: { bitrateKbps: number; channels: number }): boolean {
  return source.channels > 1 || source.bitrateKbps > SPEECH_BITRATE_KBPS
}
