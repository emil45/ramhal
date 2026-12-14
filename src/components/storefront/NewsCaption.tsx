import { isOffSite, NewsLink } from '@/components/storefront/NewsLink'
import { formatHebrewDate } from '@/lib/locale/hebrewDate'

import type { NewsItem } from '@/lib/content/homeStream'
import type { Locale } from '@/lib/locale/locale'

type NewsCaptionProps = {
  intlTag: string
  item: NewsItem
  locale: Locale
}

/** The words under a news poster, set like a plate's legend in a book: the
 * date in both calendars, then the title, then the item's own link. */
export function NewsCaption({ intlTag, item, locale }: NewsCaptionProps) {
  const date = new Date(item.date)
  const formattedDate = new Intl.DateTimeFormat(intlTag, { dateStyle: 'long' }).format(date)

  return (
    <div className="news-caption">
      <p className="news-caption-date">
        <time dateTime={item.date}>{formattedDate}</time>
        <span aria-hidden> · </span>
        <span>{formatHebrewDate(date, locale)}</span>
      </p>
      <p className="type-heading news-caption-title">{item.title}</p>
      {item.link ? (
        <NewsLink url={item.link.url} opensNewTab={isOffSite(item.link.url)} className="text-link">
          {item.link.label}
        </NewsLink>
      ) : null}
    </div>
  )
}
