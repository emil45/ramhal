import { getImageProps } from 'next/image'

import { isOffSite, NewsLink } from '@/components/storefront/NewsLink'

import type { NewsItem } from '@/lib/content/homeStream'
import type { Media } from '@/payload-types'

// The width at which the landscape poster replaces the portrait one: below it a
// 16:9 poster's lettering is too small to read.
const LANDSCAPE_FROM = '(min-width: 768px)'
const POSTER_SIZES = '(min-width: 1360px) 1264px, 100vw'

type NewsPosterProps = {
  item: NewsItem
  imageLabel: string
  // Only the first poster is in view as the page opens; the rest load when reached.
  isFirst: boolean
}

type PosterSource = { src: string; width: number; height: number }

function posterSource(media: Media | null): PosterSource | null {
  const full = media?.sizes?.full
  if (full?.url && full.width && full.height) return { src: full.url, width: full.width, height: full.height }
  if (media?.url && media.width && media.height) return { src: media.url, width: media.width, height: media.height }
  return null
}

/** A news item's poster at full width: the portrait poster on phones when the
 * editor uploaded one, the landscape poster everywhere else. The poster is the
 * institute's own artwork with its own border, so it stands bare on the page. */
export function NewsPoster({ item, imageLabel, isFirst }: NewsPosterProps) {
  const landscape = posterSource(item.image)
  if (!landscape) return null
  const portrait = posterSource(item.mobileImage)
  const alt = item.image?.alt || item.title

  const landscapeProps = getImageProps({ alt, sizes: POSTER_SIZES, priority: isFirst, ...landscape }).props
  const portraitProps = portrait ? getImageProps({ alt, sizes: '100vw', priority: isFirst, ...portrait }).props : null

  // Without a link of its own, the poster opens at full size, as a news card's image does.
  const target = item.link?.url ?? landscape.src

  return (
    <NewsLink
      url={target}
      opensNewTab={!item.link || isOffSite(item.link.url)}
      className="news-poster"
      label={item.link ? item.title : `${imageLabel}: ${item.title}`}
    >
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
    </NewsLink>
  )
}
