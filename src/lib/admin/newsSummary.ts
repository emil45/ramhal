import { LOCALES } from '../locale/locale.ts'
import { newsStatus } from './newsStatus.ts'
import { isRecord, readLocalized, readText } from './readDocument.ts'

import type { Locale } from '../locale/locale.ts'
import type { NewsKind, NewsStatus } from './newsStatus.ts'

/** An announcement or event as its editor needs to see it: is it on the homepage, and in which languages. */
export type NewsSummary = {
  status: NewsStatus
  /** The site shows an item only in the languages its title was written in (buildNewsStream). */
  writtenIn: Locale[]
  notWrittenIn: Locale[]
}

const IN_LANGUAGE: Record<Locale, string> = { he: 'בעברית', en: 'באנגלית', fr: 'בצרפתית' }
const HEBREW_LIST = new Intl.ListFormat('he', { type: 'conjunction' })

/** "בעברית" / "באנגלית ובצרפתית" */
export function inLanguages(locales: Locale[]): string {
  return HEBREW_LIST.format(locales.map((locale) => IN_LANGUAGE[locale]))
}

/** The languages a title was written in, from a title read with every language at once (`locale=all`). */
export function languagesWritten(title: unknown): Locale[] {
  return LOCALES.filter((locale) => readText(readLocalized(title, locale)) !== '')
}

/** Reads an announcement or event fetched with every language at once (`locale=all`). */
export function summariseNews(kind: NewsKind, values: unknown, now: Date): NewsSummary {
  const news = isRecord(values) ? values : {}
  const writtenIn = languagesWritten(news.title)
  return {
    status: newsStatus(kind, news, now),
    writtenIn,
    notWrittenIn: LOCALES.filter((locale) => !writtenIn.includes(locale)),
  }
}
