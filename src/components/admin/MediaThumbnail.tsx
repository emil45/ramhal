'use client'

import { useMediaPicture } from './useMediaPicture.ts'

/** A small picture from the media library, known only by its id. Nothing is drawn while there is none. */
export function MediaThumbnail({ mediaId, className }: { mediaId: number | null; className?: string }) {
  const url = useMediaPicture(mediaId, 'thumbnail')

  if (!url) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={url} alt="" />
}
