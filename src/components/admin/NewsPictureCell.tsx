'use client'

import { useMediaPicture } from './useMediaPicture.ts'

import type { DefaultCellComponentProps } from 'payload'

/** The picture the homepage shows for a news item: its photograph, or else its poster. */
export function NewsPictureCell({ rowData }: DefaultCellComponentProps) {
  const url = useMediaPicture(rowData?.artwork ?? rowData?.image, 'thumbnail')

  if (!url) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="news-thumbnail" src={url} alt="" />
}
