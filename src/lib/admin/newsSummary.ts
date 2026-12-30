import { DEFAULT_LOCALE, LOCALES } from '../locale/locale.ts'
import { pictureGivenTo } from './newsPicture.ts'
import { newsStatus } from './newsStatus.ts'
import { isRecord, readLocalized, readText } from './readDocument.ts'

import type { Locale } from '../locale/locale.ts'
import type { NewsPicture } from './newsPicture.ts'
import type { NewsKind, NewsStatus } from './newsStatus.ts'

/** An announcement or event as its editor needs to see it: is it on the homepage, in which languages, and with whose picture. */
export type NewsSummary = {
  status: NewsStatus
  /** The site shows an item only in the languages its title was written in (buildNewsStream), and only with a picture (selectNewsShowcase). */
  shownIn: Locale[]
  notWrittenIn: Locale[]
  /** Written, but with neither a picture of its own nor a Hebrew one. */
  withoutPictureIn: Locale[]
  /** Shown with the Hebrew picture, having none of its own (withHebrewPictures). */
  withHebrewPictureIn: Locale[]
  hebrewPicture: NewsPicture | null
  /** The picture that stands for the item in a list: the Hebrew one, or else the first there is. */
  leadingPicture: NewsPicture | null
}

const IN_LANGUAGE: Record<Locale, string> = { he: 'בעברית', en: 'באנגלית', fr: 'בצרפתית' }
const HEBREW_LIST = new Intl.ListFormat('he', { type: 'conjunction' })

/** "בעברית" / "באנגלית ובצרפתית" */
export function inLanguages(locales: Locale[]): string {
  return HEBREW_LIST.format(locales.map((locale) => IN_LANGUAGE[locale]))
}

/** Reads an announcement or event fetched with every language at once (`locale=all`). */
export function summariseNews(kind: NewsKind, values: unknown, now: Date): NewsSummary {
  const news = isRecord(values) ? values : {}
  const isWritten = (locale: Locale) => readText(readLocalized(news.title, locale)) !== ''
  const hasOwnPicture = (locale: Locale) => pictureGivenTo(locale, news) !== null

  const hebrewPicture = pictureGivenTo(DEFAULT_LOCALE, news)
  const written = LOCALES.filter(isWritten)
  const shownIn = written.filter((locale) => hasOwnPicture(locale) || hebrewPicture !== null)
  return {
    status: newsStatus(kind, shownIn, news.startsAt, now),
    shownIn,
    notWrittenIn: LOCALES.filter((locale) => !isWritten(locale)),
    withoutPictureIn: written.filter((locale) => !shownIn.includes(locale)),
    withHebrewPictureIn: shownIn.filter((locale) => !hasOwnPicture(locale)),
    hebrewPicture,
    leadingPicture: LOCALES.map((locale) => pictureGivenTo(locale, news)).find((picture) => picture !== null) ?? null,
  }
}
