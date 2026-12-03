import { getImageProps } from 'next/image'
import Link from 'next/link'

import { formatHebrewDate } from '@/lib/locale/hebrewDate'

import type { NewsItem } from '@/lib/content/homeStream'
import type { Locale } from '@/lib/locale/locale'
import type { Media } from '@/payload-types'
import type { ReactNode } from 'react'

// The width at which the landscape poster replaces the portrait one: below it a
// 16:9 poster's lettering is too small to read.
const LANDSCAPE_FROM = '(min-width: 768px)'
const POSTER_SIZES = '(min-width: 1360px) 1264px, 100vw'

type NewsPosterProps = {
  intlTag: string
  item: NewsItem
  imageLabel: string
  // Only the first poster is in view as the page opens; the rest load when reached.
  isFirst: boolean
  locale: Locale
}

type PosterSource = { src: string; width: number; height: number }

function posterSource(media: Media | null): PosterSource | null {
  const full = media?.sizes?.full
  if (full?.url && full.width && full.height) return { src: full.url, width: full.width, height: full.height }
  if (media?.url && media.width && media.height) return { src: media.url, width: media.width, height: media.height }
  return null
}

/** A news item shown as its poster at full width: the portrait poster on
 * phones when the editor uploaded one, the landscape poster everywhere else. */
export function NewsPoster({ intlTag, item, imageLabel, isFirst, locale }: NewsPosterProps) {
  const landscape = posterSource(item.image)
  if (!landscape) return null
  const portrait = posterSource(item.mobileImage)
  const alt = item.image?.alt || item.title

  const landscapeProps = getImageProps({ alt, sizes: POSTER_SIZES, priority: isFirst, ...landscape }).props
  const portraitProps = portrait ? getImageProps({ alt, sizes: '100vw', priority: isFirst, ...portrait }).props : null

  const date = new Date(item.date)
  const formattedDate = new Intl.DateTimeFormat(intlTag, { dateStyle: 'long' }).format(date)
  // Without a link of its own, the poster opens at full size, as a news card's image does.
  const target = item.link?.url ?? landscape.src
  const picture = (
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

  return (
    <figure className="news-poster">
      <NewsLink
        url={target}
        opensNewTab={!item.link || isOffSite(item.link.url)}
        className="news-poster-frame plate"
        label={item.link ? item.title : `${imageLabel}: ${item.title}`}
      >
        {picture}
      </NewsLink>
      <figcaption className="news-poster-caption">
        <span className="news-card-date">
          <time dateTime={item.date}>{formattedDate}</time>
          <span aria-hidden> · </span>
          <span>{formatHebrewDate(date, locale)}</span>
        </span>
        <span className="type-subheading">{item.title}</span>
        {item.link ? (
          <NewsLink url={item.link.url} opensNewTab={isOffSite(item.link.url)} className="text-link">
            {item.link.label}
          </NewsLink>
        ) : null}
      </figcaption>
    </figure>
  )
}

function isOffSite(url: string): boolean {
  return /^https?:\/\//.test(url)
}

function NewsLink({
  children,
  className,
  label,
  opensNewTab,
  url,
}: {
  children: ReactNode
  className: string
  label?: string
  opensNewTab: boolean
  url: string
}) {
  if (opensNewTab) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className={className} aria-label={label}>
        {children}
      </a>
    )
  }
  return (
    <Link href={url} className={className} aria-label={label}>
      {children}
    </Link>
  )
}
