import { isBeforeToday } from './adminDateTime.ts'
import { readText } from './readDocument.ts'

import type { Locale } from '../locale/locale.ts'

export type NewsKind = 'announcement' | 'event'
export type NewsStatus = 'shown' | 'past' | 'noPicture'

export const NEWS_STATUS_LABELS: Record<NewsStatus, string> = {
  shown: 'מוצג בדף הבית',
  past: 'מוצג, אבל התאריך עבר',
  noPicture: 'לא מוצג: חסרה תמונה',
}

/**
 * Whether a news item is on the homepage right now, in any language. Nothing
 * disappears by itself, so an event whose day is over is still shown, and is
 * pointed out for the editor to delete. An announcement's date only orders the
 * list, so it never makes the announcement past.
 */
export function newsStatus(kind: NewsKind, shownIn: Locale[], startsAt: unknown, now: Date): NewsStatus {
  if (shownIn.length === 0) return 'noPicture'
  const day = readText(startsAt)
  return kind === 'event' && day && isBeforeToday(day, now) ? 'past' : 'shown'
}
