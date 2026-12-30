'use client'

import { useMediaPicture } from './useMediaPicture.ts'

import type { DefaultCellComponentProps } from 'payload'

/** A small cover image in the books list, instead of a bare filename link —
 * most books have a typeset cover, so this is what makes the
 * list recognisable at a glance. */
export function CoverThumbnail({ cellData }: DefaultCellComponentProps) {
  const url = useMediaPicture(cellData, 'thumbnail')

  if (!url) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" width={40} height={60} style={{ objectFit: 'cover', borderRadius: '2px', display: 'block' }} />
}
