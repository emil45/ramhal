import { LOCALES } from '../locale/locale.ts'
import { formatAdminDate } from './adminDateTime.ts'
import { newsStatus } from './newsStatus.ts'
import { firstLocalizedText, hasWrittenText, isRecord, LANGUAGE_NAMES, mediaUrl, readLocalized, readText } from './readDocument.ts'

import type { Locale } from '../locale/locale.ts'
import type { NewsKind, NewsStatus } from './newsStatus.ts'

/** How the item reads in one of the site's languages. */
export type NewsSummaryLanguage = { locale: Locale; label: string; title: string; hasText: boolean }

/** An announcement or event as its editor needs to see it: is it on the homepage, and how does it look there. */
export type NewsSummary = {
  title: string
  status: NewsStatus
  pictureUrl: string | null
  /** When and where, as one short line each; only what was filled in. */
  details: string[]
  languages: NewsSummaryLanguage[]
}

/** Reads an announcement or event fetched with every language at once (`locale=all`) and its pictures populated (`depth=1`). */
export function summariseNews(kind: NewsKind, values: unknown, now: Date): NewsSummary {
  const news = isRecord(values) ? values : {}
  const startsAt = readText(news.startsAt)
  // An event takes place on its date; an announcement says when in words.
  const day = kind === 'event' ? (startsAt ? formatAdminDate(startsAt) : '') : firstLocalizedText(news.days)
  const text = kind === 'event' ? news.description : news.body

  return {
    title: firstLocalizedText(news.title),
    status: newsStatus(kind, news, now),
    // The homepage prefers the photograph too, and falls back to the poster.
    pictureUrl: mediaUrl(news.artwork, 'card') ?? mediaUrl(news.image, 'card'),
    details: [[day, readText(news.time)].filter(Boolean).join(', '), firstLocalizedText(news.location), readText(news.phone)].filter(Boolean),
    languages: LOCALES.map((locale) => ({
      locale,
      label: LANGUAGE_NAMES[locale],
      title: readText(readLocalized(news.title, locale)),
      hasText: hasWrittenText(readLocalized(text, locale)),
    })),
  }
}
