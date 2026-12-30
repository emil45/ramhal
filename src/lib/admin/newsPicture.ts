import { isRecord, readLocalized } from './readDocument.ts'

import type { Locale } from '../locale/locale.ts'

/**
 * A news item keeps its one picture in one of two fields, because the homepage
 * treats them differently: `artwork` is a photograph that fills the stage, and
 * `image` a finished poster that must be shown whole.
 */
export type NewsPictureKind = 'photograph' | 'poster'
export type NewsPicture = { mediaId: number; kind: NewsPictureKind }
export type NewsPictureFields = { artwork: number | null; image: number | null }

function readMediaId(value: unknown): number | null {
  const id = isRecord(value) ? value.id : value
  return typeof id === 'number' ? id : null
}

/** The picture the homepage shows: the photograph, or else the poster. */
export function readNewsPicture(artwork: unknown, image: unknown): NewsPicture | null {
  const artworkId = readMediaId(artwork)
  if (artworkId !== null) return { mediaId: artworkId, kind: 'photograph' }
  const imageId = readMediaId(image)
  return imageId === null ? null : { mediaId: imageId, kind: 'poster' }
}

/** The picture given to one language, from an item read with every language at once (`locale=all`). */
export function pictureGivenTo(locale: Locale, news: unknown): NewsPicture | null {
  if (!isRecord(news)) return null
  return readNewsPicture(readLocalized(news.artwork, locale), readLocalized(news.image, locale))
}

/** Where a picture is stored once it is chosen, or once the editor says what kind it is. */
export function storeNewsPicture(picture: NewsPicture | null): NewsPictureFields {
  return {
    artwork: picture?.kind === 'photograph' ? picture.mediaId : null,
    image: picture?.kind === 'poster' ? picture.mediaId : null,
  }
}
