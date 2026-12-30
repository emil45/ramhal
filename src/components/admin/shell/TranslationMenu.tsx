'use client'

import { useConfig, useLocale } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { editedEntity } from '../../../lib/admin/adminNavigation.ts'
import { hasLocalizedField } from '../../../lib/admin/hasLocalizedField.ts'
import { LANGUAGE_NAMES } from '../../../lib/admin/readDocument.ts'
import { DEFAULT_LOCALE, LOCALES } from '../../../lib/locale/locale.ts'

/**
 * The way to the English and French text of an item, in place of Payload's
 * language drop-down. The admin is worked in Hebrew, so translations stay folded
 * behind one quiet word; while one is being written, the page says so and offers
 * the way back. Links, so that Payload asks before leaving unsaved changes behind.
 */
export function TranslationMenu() {
  const pathname = usePathname()
  const { code: editingLocale } = useLocale()
  const { getEntityConfig } = useConfig()

  const entity = editedEntity(pathname)
  if (!entity) return null
  const config = entity.type === 'global' ? getEntityConfig({ globalSlug: entity.slug }) : getEntityConfig({ collectionSlug: entity.slug })
  if (!config || !hasLocalizedField(config.fields)) return null

  const writing = LOCALES.find((locale) => locale === editingLocale)
  if (writing && writing !== DEFAULT_LOCALE) {
    return (
      <div className="translation-notice">
        <span className="translation-notice__language">תרגום ל{LANGUAGE_NAMES[writing]}</span>
        <Link href={`${pathname}?locale=${DEFAULT_LOCALE}`} prefetch={false}>
          חזרה לעברית
        </Link>
      </div>
    )
  }

  return (
    // Keyed by page, so that the list does not stay open on the next item.
    <details key={pathname} className="translation-menu">
      <summary>תרגום</summary>
      <ul>
        {LOCALES.filter((locale) => locale !== DEFAULT_LOCALE).map((locale) => (
          <li key={locale}>
            <Link href={`${pathname}?locale=${locale}`} prefetch={false}>
              {LANGUAGE_NAMES[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}
