'use client'

import { useFormFields } from '@payloadcms/ui'

import { useMediaPicture } from './useMediaPicture.ts'
import { formatAdminDate } from '../../lib/admin/adminDateTime.ts'
import { readNewsPicture } from '../../lib/admin/newsPicture.ts'
import { readText } from '../../lib/admin/readDocument.ts'

/** The words and picture on screen, set as the homepage's news stage will set them, before anything is saved. */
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
  const picture = readNewsPicture(values.artwork, values.image)
  const pictureUrl = useMediaPicture(picture?.mediaId, 'card')
  const { startsAt } = values
  const date = !values.days && (typeof startsAt === 'string' || startsAt instanceof Date) ? formatAdminDate(new Date(startsAt).toISOString()) : ''
  const when = [values.days, values.time].filter(Boolean).join(' · ')

  return (
    <section className="news-preview" aria-label="כך זה ייראה בדף הבית">
      <h3>כך זה ייראה בדף הבית</h3>
      <div className="news-preview__stage">
        <div className="news-preview__picture" data-kind={picture?.kind}>
          {picture && pictureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pictureUrl} alt="" />
          ) : (
            <span>כאן תופיע התמונה</span>
          )}
        </div>
        <div className="news-preview__words">
          {date && <span className="news-preview__date">{date}</span>}
          <strong>{values.title || 'כאן תופיע הכותרת'}</strong>
          {when && <span>{when}</span>}
          {values.location && <span>{values.location}</span>}
        </div>
      </div>
    </section>
  )
}
