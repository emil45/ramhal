'use client'

import { useDocumentInfo, useLocale } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { summariseNews } from '../../lib/admin/newsSummary.ts'
import { DEFAULT_LOCALE } from '../../lib/locale/locale.ts'

import type { NewsSummary as Summary } from '../../lib/admin/newsSummary.ts'

/**
 * The top of an announcement's or event's page: whether it is on the homepage,
 * the picture shown there, and which languages it is written in. Like
 * BookSummary it reads the saved item, not the form, because saving is
 * publishing: this is what visitors see now, and it refreshes after every save.
 */
export function NewsSummary() {
  const { id, collectionSlug, lastUpdateTime } = useDocumentInfo()
  const { code: editingLocale } = useLocale()
  const [summary, setSummary] = useState<Summary | null>(null)

  useEffect(() => {
    if (id === undefined) return

    const controller = new AbortController()
    fetch(`/api/${collectionSlug}/${id}?locale=all&depth=1`, { credentials: 'include', signal: controller.signal })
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

  return (
    <section className="news-summary" aria-label="סיכום">
      <div className="news-summary__picture">
        {summary.pictureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={summary.pictureUrl} alt="" />
        ) : (
          <span>אין תמונה</span>
        )}
      </div>

      <div className="news-summary__body">
        <header className="news-summary__header">
          <NewsStatusBadge status={summary.status} />
          {summary.status !== 'noPicture' && (
            <a href="/" target="_blank" rel="noreferrer">
              צפייה בדף הבית
            </a>
          )}
        </header>

        {summary.status === 'noPicture' && <p className="news-summary__hint">כדי שהפריט יופיע בדף הבית, מוסיפים תמונת רקע או מודעה ושומרים.</p>}
        {summary.status === 'past' && <p className="news-summary__hint">האירוע נשאר בדף הבית עד שמוחקים אותו (בתפריט שלוש הנקודות).</p>}

        {summary.details.length > 0 && <p className="news-summary__details">{summary.details.join(' · ')}</p>}

        <details className="translations-overview" open={editingLocale !== DEFAULT_LOCALE}>
          <summary>תרגומים לאנגלית ולצרפתית</summary>
          <ul className="news-summary__languages">
            {summary.languages.map((language) => (
              <li key={language.locale} aria-current={language.locale === editingLocale ? 'true' : undefined}>
                <strong>{language.label}</strong>
                <span>{language.title ? <bdi>{language.title}</bdi> : 'אין כותרת'}</span>
                {language.title && !language.hasText && <span className="news-summary__absent">בלי תוכן</span>}
                {language.locale === editingLocale ? (
                  <span className="news-summary__editing">עורכים כעת</span>
                ) : (
                  <a href={`?locale=${language.locale}`}>עריכה ב{language.label}</a>
                )}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}
