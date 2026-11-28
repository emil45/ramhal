'use client'

import { useSyncExternalStore } from 'react'

import { formatHebrewDate } from '@/lib/locale/hebrewDate'

import type { Locale } from '@/lib/locale/locale'

/** The date never changes while the page is open often enough to need a subscription. */
const subscribeToNothing = () => () => {}

/**
 * Today's Hebrew date, read from the visitor's clock. The homepage is cached
 * until an editor saves, so a date rendered on the server would go stale; the
 * server renders an empty line of the same height and the browser fills it in.
 */
export function HebrewToday({ locale, className }: { locale: Locale; className?: string }) {
  const today = useSyncExternalStore(
    subscribeToNothing,
    () => formatHebrewDate(new Date(), locale),
    () => null,
  )
  return <p className={className}>{today}</p>
}
