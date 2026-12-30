import { useLocale } from '@payloadcms/ui'

import { DEFAULT_LOCALE, LOCALES } from '../../lib/locale/locale.ts'

import type { Locale } from '../../lib/locale/locale.ts'

/** The language whose text the form on screen holds. */
export function useEditingLocale(): Locale {
  const { code } = useLocale()
  return LOCALES.find((locale) => locale === code) ?? DEFAULT_LOCALE
}
