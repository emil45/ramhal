'use client'

import { toast, useField, useFormFields, useListDrawer } from '@payloadcms/ui'
import { ImagePlus } from 'lucide-react'
import { useId, useState } from 'react'

import { useMediaPicture } from './useMediaPicture.ts'
import { useMediaUpload } from './useMediaUpload.ts'
import { readNewsPicture, storeNewsPicture } from '../../lib/admin/newsPicture.ts'
import { readText } from '../../lib/admin/readDocument.ts'

import type { NewsPicture, NewsPictureKind } from '../../lib/admin/newsPicture.ts'

/** Named one by one rather than image/*, so that an iPhone hands over a JPEG and not its own HEIC, which browsers cannot show. */
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const KINDS: { kind: NewsPictureKind; label: string; hint: string }[] = [
  { kind: 'photograph', label: 'צילום בלי כיתוב', hint: 'ממלא את ראש דף הבית, והמילים נכתבות לידו. הכי יפה: תמונה לרוחב, כשהנושא במרכז.' },
  { kind: 'poster', label: 'מודעה מוכנה עם כיתוב', hint: 'מוצגת בשלמותה, בלי חיתוך. הכי יפה: לרוחב, ביחס 16:9.' },
]

/** The picture of an announcement or event: dropped, taken from the device or picked from the library, in one step. */
export function NewsPictureField() {
  const { value: artwork, setValue: setArtwork } = useField<unknown>({ path: 'artwork' })
  const { value: image, setValue: setImage } = useField<unknown>({ path: 'image' })
  const title = readText(useFormFields(([fields]) => fields.title?.value))
  const [ListDrawer, , { closeDrawer, openDrawer }] = useListDrawer({ collectionSlugs: ['media'], uploads: true })
  const uploadPicture = useMediaUpload()
  const [isUploading, setIsUploading] = useState(false)
  const [isDraggedOver, setIsDraggedOver] = useState(false)
  const kindName = useId()

  const picture = readNewsPicture(artwork, image)
  const pictureUrl = useMediaPicture(picture?.mediaId, 'card')

  function store(next: NewsPicture | null) {
    const fields = storeNewsPicture(next)
    setArtwork(fields.artwork)
    setImage(fields.image)
  }

  function choose(mediaId: number) {
    store({ mediaId, kind: picture?.kind ?? 'photograph' })
  }

  async function upload(file: File | undefined) {
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('אפשר להעלות תמונה מסוג JPG, PNG או WebP.')
      return
    }
    setIsUploading(true)
    try {
      const mediaId = await uploadPicture(file, title)
      if (mediaId === null) toast.error('התמונה לא הועלתה. נסו שוב.')
      else choose(mediaId)
    } catch (error) {
      toast.error('התמונה לא הועלתה. נסו שוב.')
      throw error
    } finally {
      setIsUploading(false)
    }
  }

  const chosenKind = KINDS.find(({ kind }) => kind === picture?.kind)

  return (
    <div className="field-type news-picture-field">
      <span className="field-label">תמונה</span>
      <div
        className="news-picture-field__box"
        data-dragged-over={isDraggedOver || undefined}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDraggedOver(true)
        }}
        onDragLeave={() => setIsDraggedOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDraggedOver(false)
          void upload(event.dataTransfer.files[0])
        }}
      >
        {picture && pictureUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pictureUrl} alt="" />
        )}
        <div className="news-picture-field__actions">
          <label className={picture ? 'admin-button' : 'admin-button admin-button--primary'} aria-disabled={isUploading}>
            <ImagePlus aria-hidden className="admin-icon" />
            {isUploading ? 'מעלה…' : picture ? 'החלפת התמונה' : 'העלאת תמונה'}
            <input
              type="file"
              accept={ACCEPTED_TYPES.join(',')}
              disabled={isUploading}
              onChange={(event) => {
                void upload(event.target.files?.[0])
                // Choosing the same file again after a failure must count as a change.
                event.target.value = ''
              }}
            />
          </label>
          <button type="button" className="admin-button" disabled={isUploading} onClick={openDrawer}>
            בחירה מהקיימות
          </button>
          {picture && (
            <button type="button" className="admin-button" disabled={isUploading} onClick={() => store(null)}>
              הסרה
            </button>
          )}
        </div>
        {!picture && <p className="news-picture-field__hint">בלי תמונה הפריט לא מוצג בדף הבית.</p>}
      </div>

      {picture && (
        <fieldset className="news-picture-field__kind">
          <legend>מה יש בתמונה?</legend>
          {KINDS.map(({ kind, label }) => (
            <label key={kind}>
              <input type="radio" name={kindName} checked={picture.kind === kind} onChange={() => store({ ...picture, kind })} />
              {label}
            </label>
          ))}
          {chosenKind && <p className="news-picture-field__hint">{chosenKind.hint}</p>}
        </fieldset>
      )}

      <ListDrawer
        allowCreate={false}
        onSelect={({ docID }) => {
          choose(Number(docID))
          closeDrawer()
        }}
      />
    </div>
  )
}
