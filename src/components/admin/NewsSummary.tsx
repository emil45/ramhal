'use client'

import { useDocumentInfo, useLocale } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { inLanguages, summariseNews } from '../../lib/admin/newsSummary.ts'
import { LANGUAGE_NAMES } from '../../lib/admin/readDocument.ts'
import { LOCALES } from '../../lib/locale/locale.ts'

import type { NewsSummary as Summary } from '../../lib/admin/newsSummary.ts'

/**
 * The top of an announcement's or event's page: whether it is on the homepage
 * now, and in which languages. It reads the saved item, not the form, because
 * saving is publishing: this is what visitors see now, and it refreshes after
 * every save.
 */
export function NewsSummary() {
  const { id, collectionSlug, lastUpdateTime } = useDocumentInfo()
  const { code: editingLocale } = useLocale()
  const [summary, setSummary] = useState<Summary | null>(null)

  useEffect(() => {
    if (id === undefined) return

    const controller = new AbortController()
    fetch(`/api/${collectionSlug}/${id}?locale=all&depth=0`, { credentials: 'include', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((news: unknown) => {
        if (news) setSummary(summariseNews(collectionSlug === 'events' ? 'event' : 'announcement', news, new Date()))
      })
      .catch((error) => {
        if (error.name !== 'AbortError') throw error
      })

    return () => controller.abort()
  }, [id, collectionSlug, lastUpdateTime])

  if (!summary) return null
  const { status, writtenIn, notWrittenIn } = summary

  return (
    <section className="news-summary" aria-label="מצב בדף הבית">
      <p className="news-summary__status">
        <NewsStatusBadge status={status} />
        {status !== 'noPicture' && (
          <>
            <span>{inLanguages(writtenIn)}</span>
            <a href="/" target="_blank" rel="noreferrer">
              צפייה בדף הבית
            </a>
          </>
        )}
      </p>
      {status === 'noPicture' && <p>כדי שיופיע בדף הבית, מוסיפים תמונה ושומרים.</p>}
      {status === 'past' && <p>האירוע נשאר בדף הבית עד שמוחקים אותו (בתפריט שלוש הנקודות).</p>}
      {notWrittenIn.length > 0 && (
        <p className="news-summary__untranslated">
          {inLanguages(notWrittenIn)} הפריט לא מופיע, כי לא נכתבה שם כותרת. זה בסדר, התרגום לא חובה.
        </p>
      )}
      <p className="news-summary__translations">
        {LOCALES.filter((locale) => locale !== editingLocale).map((locale) => (
          <a key={locale} href={`?locale=${locale}`}>
            {writtenIn.includes(locale) ? 'עריכה' : 'כתיבה'} ב{LANGUAGE_NAMES[locale]}
          </a>
        ))}
      </p>
    </section>
  )
}
