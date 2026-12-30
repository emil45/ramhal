'use client'

import { useDocumentInfo, useLocale } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { AdminBadge } from './AdminBadge.tsx'
import { useExchangeRates } from './useExchangeRates.ts'
import { summariseBook } from '../../lib/admin/bookSummary.ts'
import { DEFAULT_LOCALE } from '../../lib/locale/locale.ts'


/**
 * The top of a book's page: the book as the shop shows it, in every language
 * at once, and what is still missing. It reads the saved book rather than the
 * form, because saving is publishing: this is what visitors see now, and it
 * refreshes after every save.
 */
export function BookSummary() {
  const { id, lastUpdateTime } = useDocumentInfo()
  const { code: editingLocale } = useLocale()
  const [book, setBook] = useState<unknown>(null)
  const rates = useExchangeRates()

  useEffect(() => {
    if (id === undefined) return

    const controller = new AbortController()
    fetch(`/api/books/${id}?locale=all&depth=1`, { credentials: 'include', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((saved: unknown) => {
        if (saved) setBook(saved)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') throw error
      })

    return () => controller.abort()
  }, [id, lastUpdateTime])

  if (!book || !rates) return null
  const summary = summariseBook(book, rates)

  return (
    <section className="book-summary" aria-label="סיכום הספר">
      <div className="book-summary__cover">
        {summary.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={summary.coverUrl} alt="" />
        ) : (
          <span className="book-summary__no-cover">אין תמונה</span>
        )}
      </div>

      <div className="book-summary__body">
        <header className="book-summary__header">
          <h2 className="book-summary__title">{summary.title}</h2>
          {summary.subtitle && <p className="book-summary__subtitle">{summary.subtitle}</p>}
          {summary.creatorCredit && <p className="book-summary__credit">{summary.creatorCredit}</p>}
          <div className="book-summary__badges">
            {summary.inStock ? <AdminBadge tone="positive">במלאי</AdminBadge> : <AdminBadge tone="negative">אזל מהמלאי</AdminBadge>}
            {summary.markedNew && <AdminBadge tone="info">מסומן כחדש</AdminBadge>}
            {summary.featuredOnHomepage && <AdminBadge tone="info">מוצג בדף הבית</AdminBadge>}
            {summary.isOnSale && <AdminBadge tone="attention">במבצע</AdminBadge>}
            {summary.needsReview && <AdminBadge tone="attention">דורש בדיקה</AdminBadge>}
          </div>
        </header>

        <dl className="book-summary__facts">
          <dt>מחיר</dt>
          <dd className="book-summary__prices">
            {summary.prices.length === 0 && 'אין מחיר, ולכן אי אפשר לקנות אותו'}
            {summary.prices.map((price) => (
              <span key={price.currency} className="book-summary__price">
                <span dir="ltr">{price.price}</span>
                {price.priceBeforeSale && (
                  <s dir="ltr" className="book-summary__before-sale">
                    {price.priceBeforeSale}
                  </s>
                )}
              </span>
            ))}
          </dd>
          <dt>שפת החיבור</dt>
          <dd>{summary.bookLanguage || '—'}</dd>
          <dt>בחנות</dt>
          <dd>{summary.shopPlacement}</dd>
          {summary.category && (
            <>
              <dt>קטגוריה</dt>
              <dd>{summary.category}</dd>
            </>
          )}
          <dt>הוצאה</dt>
          <dd>{summary.publisher}</dd>
          <dt>תמונות</dt>
          <dd>{summary.imageCount === 0 ? 'אין' : summary.imageCount === 1 ? 'תמונה אחת' : `${summary.imageCount} תמונות`}</dd>
          {summary.colours.length > 0 && (
            <>
              <dt>צבעים</dt>
              <dd className="book-summary__colours">
                {summary.colours.map((colour) => (
                  <span key={`${colour.name}-${colour.swatch}`} className="book-summary__colour">
                    <span aria-hidden className="book-summary__swatch" style={{ background: colour.swatch }} />
                    {colour.name}
                  </span>
                ))}
              </dd>
            </>
          )}
          <dt>קובץ דוגמא</dt>
          <dd>
            {summary.samplePdfUrl ? (
              <a href={summary.samplePdfUrl} target="_blank" rel="noreferrer">
                פתיחת הקובץ
              </a>
            ) : (
              'אין'
            )}
          </dd>
        </dl>

        <details className="translations-overview" open={editingLocale !== DEFAULT_LOCALE}>
          <summary>תרגומים לאנגלית ולצרפתית</summary>
          <table className="book-summary__languages">
            <thead>
              <tr>
                <th scope="col">שפה</th>
                <th scope="col">כותרת</th>
                <th scope="col">תיאור</th>
                <th scope="col" aria-label="קישורים" />
              </tr>
            </thead>
            <tbody>
              {summary.languages.map((language) => (
                <tr key={language.locale} aria-current={language.locale === editingLocale ? 'true' : undefined}>
                  <th scope="row">{language.label}</th>
                  <td>{language.title ? <bdi>{language.title}</bdi> : <span className="book-summary__absent">אין</span>}</td>
                  <td>{language.hasDescription ? 'יש' : <span className="book-summary__absent">אין</span>}</td>
                  <td>
                    <div className="book-summary__links">
                      {language.locale === editingLocale ? (
                        <span className="book-summary__editing">עורכים כעת</span>
                      ) : (
                        <a href={`?locale=${language.locale}`}>עריכה ב{language.label}</a>
                      )}
                      {language.sitePath && (
                        <a href={language.sitePath} target="_blank" rel="noreferrer">
                          צפייה באתר
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>

        {summary.missing.length > 0 && (
          <p className="book-summary__missing">כדאי להשלים: {summary.missing.join(' · ')}</p>
        )}
      </div>
    </section>
  )
}
