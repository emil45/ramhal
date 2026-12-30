'use client'

import { useFormFields } from '@payloadcms/ui'

import { useEditingLocale } from './useEditingLocale.ts'
import { useMediaPicture } from './useMediaPicture.ts'
import { useNewsSummary } from './useNewsSummary.ts'
import { INSTITUTE_TIME_ZONE } from '../../lib/admin/adminDateTime.ts'
import { readNewsPicture } from '../../lib/admin/newsPicture.ts'
import { inLanguages } from '../../lib/admin/newsSummary.ts'
import { readText } from '../../lib/admin/readDocument.ts'
import { DEFAULT_LOCALE, LOCALE_CONFIG } from '../../lib/locale/locale.ts'

/** The words and picture on screen, set as the homepage's news stage will set them in the language being edited, before anything is saved. */
export function NewsPreview() {
  const values = useFormFields(([fields]) => ({
    title: readText(fields.title?.value),
    days: readText(fields.days?.value),
    time: readText(fields.time?.value),
    location: readText(fields.location?.value),
    startsAt: fields.startsAt?.value,
    artwork: fields.artwork?.value,
    image: fields.image?.value,
  }))
  const editingLocale = useEditingLocale()
  const { direction, intlTag } = LOCALE_CONFIG[editingLocale]
  const summary = useNewsSummary()
  // On the Hebrew form this would bring back a picture the editor has just removed.
  const borrowedPicture = editingLocale === DEFAULT_LOCALE ? null : summary?.hebrewPicture
  const picture = readNewsPicture(values.artwork, values.image) ?? borrowedPicture
  const pictureUrl = useMediaPicture(picture?.mediaId, 'card')
  const { startsAt } = values
  const date = !values.days && (typeof startsAt === 'string' || startsAt instanceof Date) ? new Intl.DateTimeFormat(intlTag, { dateStyle: 'long', timeZone: INSTITUTE_TIME_ZONE }).format(new Date(startsAt)) : ''
  const when = [values.days, values.time].filter(Boolean).join(' · ')

  const heading = `כך זה ייראה בדף הבית ${inLanguages([editingLocale])}`

  return (
    <section className="news-preview" aria-label={heading}>
      <h3>{heading}</h3>
      <div className="news-preview__stage">
        <div className="news-preview__picture" data-kind={picture?.kind}>
          {picture && pictureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pictureUrl} alt="" />
          ) : (
            <span>כאן תופיע התמונה</span>
          )}
        </div>
        <div className="news-preview__words" dir={direction}>
          {date && <span className="news-preview__date">{date}</span>}
          <strong>{values.title || `כאן תופיע הכותרת ${inLanguages([editingLocale])}`}</strong>
          {when && <span>{when}</span>}
          {values.location && <span>{values.location}</span>}
        </div>
      </div>
    </section>
  )
}
