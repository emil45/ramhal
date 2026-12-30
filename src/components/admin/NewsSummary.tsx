'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { useEditingLocale } from './useEditingLocale.ts'
import { useNewsSummary } from './useNewsSummary.ts'
import { inLanguages } from '../../lib/admin/newsSummary.ts'
import { LANGUAGE_NAMES } from '../../lib/admin/readDocument.ts'
import { DEFAULT_LOCALE, LOCALES } from '../../lib/locale/locale.ts'
import { localePath } from '../../lib/locale/routes.ts'

import type { Locale } from '../../lib/locale/locale.ts'
import type { NewsSummary as Summary } from '../../lib/admin/newsSummary.ts'

function languageState({ shownIn, notWrittenIn }: Summary, locale: Locale): string {
  if (shownIn.includes(locale)) return 'מוצג'
  return notWrittenIn.includes(locale) ? 'לא נכתב' : 'חסרה תמונה'
}

/**
 * The top of an announcement's or event's page: whether it is on the homepage
 * now, and its three languages side by side, the one being edited marked.
 */
export function NewsSummary() {
  const pathname = usePathname()
  const editingLocale = useEditingLocale()
  const summary = useNewsSummary()

  if (!summary) return null
  const { status, shownIn, withoutPictureIn, withHebrewPictureIn } = summary
  const isTranslation = editingLocale !== DEFAULT_LOCALE

  return (
    <section className="news-summary" aria-label="מצב בדף הבית">
      <p className="news-summary__status">
        <NewsStatusBadge status={status} />
        {shownIn.includes(editingLocale) && (
          <a href={localePath(editingLocale, '/')} target="_blank" rel="noreferrer">
            צפייה בדף הבית {inLanguages([editingLocale])}
          </a>
        )}
      </p>
      {status === 'noPicture' && <p>כדי שיופיע בדף הבית, מוסיפים תמונה ושומרים.</p>}
      {status === 'past' && <p>האירוע נשאר בדף הבית עד שמוחקים אותו (בתפריט שלוש הנקודות).</p>}
      {status !== 'noPicture' && withoutPictureIn.length > 0 && <p>{inLanguages(withoutPictureIn)} הפריט לא מופיע, כי חסרה תמונה.</p>}

      <nav className="news-languages" aria-label="שפת העריכה">
        {LOCALES.map((locale) => (
          <Link key={locale} href={`${pathname}?locale=${locale}`} prefetch={false} aria-current={locale === editingLocale ? 'page' : undefined}>
            <strong>{LANGUAGE_NAMES[locale]}</strong>
            <span>{languageState(summary, locale)}</span>
          </Link>
        ))}
      </nav>

      {isTranslation ? (
        <p>
          עורכים עכשיו {inLanguages([editingLocale])} בלבד: הכותרת, התמונה והטקסטים כאן לא משנים את השפות האחרות. רק התאריך, השעה, הטלפון וכתובת
          הקישור משותפים לכל השפות.
        </p>
      ) : (
        withHebrewPictureIn.length > 0 && (
          <p>{inLanguages(withHebrewPictureIn)} מוצגת אותה תמונה. לתמונה אחרת עוברים לשפה ומעלים אותה שם.</p>
        )
      )}
    </section>
  )
}
