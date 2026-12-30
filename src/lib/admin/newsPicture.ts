import { isRecord } from './readDocument.ts'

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

/** Where a picture is stored once it is chosen, or once the editor says what kind it is. */
export function storeNewsPicture(picture: NewsPicture | null): NewsPictureFields {
  return {
    artwork: picture?.kind === 'photograph' ? picture.mediaId : null,
    image: picture?.kind === 'poster' ? picture.mediaId : null,
  }
}
