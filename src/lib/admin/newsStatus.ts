import { isBeforeToday } from './adminDateTime.ts'
import { isRecord, readText } from './readDocument.ts'

export type NewsKind = 'announcement' | 'event'
export type NewsStatus = 'shown' | 'past' | 'noPicture'

export const NEWS_STATUS_LABELS: Record<NewsStatus, string> = {
  shown: 'מוצג בדף הבית',
  past: 'מוצג, אבל התאריך עבר',
  noPicture: 'לא מוצג: חסרה תמונה',
}

/**
 * Whether a news item is on the homepage right now. The rule is the
 * storefront's own (selectNewsShowcase): an item needs a photograph or a
 * poster. Nothing disappears by itself, so an event whose day is over is still
 * shown, and is pointed out for the editor to delete. An announcement's date
 * only orders the list, so it never makes the announcement past.
 */
export function newsStatus(kind: NewsKind, values: unknown, now: Date): NewsStatus {
  const news = isRecord(values) ? values : {}
  if (!news.artwork && !news.image) return 'noPicture'
  const startsAt = readText(news.startsAt)
  return kind === 'event' && startsAt && isBeforeToday(startsAt, now) ? 'past' : 'shown'
}
