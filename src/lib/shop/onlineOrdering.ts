import type { Locale } from '@/lib/locale/locale'

/**
 * The one switch for selling books online, per language. English and French
 * are closed until the institute has decided what shipping abroad costs; set a
 * language to `true` to open it again. Books and prices stay visible either
 * way, and donations do not depend on it.
 */
const ONLINE_ORDERING_OPEN: Record<Locale, boolean> = {
  he: true,
  en: false,
  fr: false,
}

export function isOnlineOrderingOpen(locale: Locale): boolean {
  return ONLINE_ORDERING_OPEN[locale]
}
