import { getImageProps } from 'next/image'

import { posterSource } from '@/lib/content/posterSource'

import type { NewsItem } from '@/lib/content/homeStream'

// The width at which the landscape poster replaces the portrait one: below it a
// 16:9 poster's lettering is too small to read.
const LANDSCAPE_FROM = '(min-width: 900px)'
const POSTER_SIZES = '(min-width: 900px) 56vw, 100vw'

type NewsPosterProps = {
  isFirst: boolean
  item: NewsItem
}

/** A news item's poster, whole: the portrait poster on phones when the editor
 * uploaded one, the landscape poster everywhere else. */
export function NewsPoster({ item, isFirst }: NewsPosterProps) {
  const landscape = posterSource(item.image)
  if (!landscape) return null
  const portrait = posterSource(item.mobileImage)
  const alt = item.image?.alt || item.title

  const landscapeProps = getImageProps({ alt, sizes: POSTER_SIZES, priority: isFirst, ...landscape }).props
  const portraitProps = portrait ? getImageProps({ alt, sizes: '100vw', priority: isFirst, ...portrait }).props : null

  return (
    <picture>
      {portraitProps ? (
        <source
          media={LANDSCAPE_FROM}
          srcSet={landscapeProps.srcSet}
          sizes={POSTER_SIZES}
          width={landscape.width}
          height={landscape.height}
        />
      ) : null}
      <img {...(portraitProps ?? landscapeProps)} alt={alt} className="news-poster-image" />
    </picture>
  )
}
