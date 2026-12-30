import { Phone } from 'lucide-react'

import { isOffSite, NewsLink } from '@/components/storefront/NewsLink'
import { RichText } from '@/components/storefront/RichText'
import { buttonVariants } from '@/components/ui/button'
import { formatPhone } from '@/lib/content/formatPhone'
import { phoneHref } from '@/lib/content/phoneHref'
import { posterSource } from '@/lib/content/posterSource'
import { formatHebrewDate } from '@/lib/locale/hebrewDate'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { NewsItem } from '@/lib/content/homeStream'
import type { Locale } from '@/lib/locale/locale'

type NewsDetailsProps = {
  dict: Dictionary
  intlTag: string
  item: NewsItem
  locale: Locale
}

/** The words side of the news stage, set like a printed invitation: the title,
 * who and what, the hour in large figures beside the day and the place, and the
 * number to call. Every part but the title is there only if the editor filled
 * it in. */
export function NewsDetails({ dict, intlTag, item, locale }: NewsDetailsProps) {
  const date = new Date(item.date)
  const formattedDate = new Intl.DateTimeFormat(intlTag, { dateStyle: 'long' }).format(date)
  const poster = item.artwork ? null : posterSource(item.image)

  return (
    <div className="news-details">
      {item.days ? null : (
        <p className="news-date">
          <time dateTime={item.date}>{formattedDate}</time>
          <span aria-hidden> · </span>
          <span>{formatHebrewDate(date, locale)}</span>
        </p>
      )}
      <h2 className="type-title news-title">{item.title}</h2>
      {item.body ? <RichText className="news-body" content={item.body} /> : null}
      {item.days || item.time || item.location ? (
        <div className="news-when">
          {item.time ? <p className="news-time">{item.time}</p> : null}
          <div>
            {item.days ? <p className="news-days">{item.days}</p> : null}
            {item.location ? <p className="news-place">{item.location}</p> : null}
          </div>
        </div>
      ) : null}
      {item.phone || item.link || poster ? (
        <div className="news-actions">
          {item.phone ? (
            <a
              href={phoneHref(item.phone)}
              className={buttonVariants({ size: 'lg', className: 'news-call' })}
            >
              <Phone aria-hidden strokeWidth={1.75} />
              <span>
                {dict.home.callForDetails} <bdi dir="ltr">{formatPhone(item.phone)}</bdi>
              </span>
            </a>
          ) : null}
          {item.link ? (
            <NewsLink url={item.link.url} opensNewTab={isOffSite(item.link.url)} className="text-link news-link">
              {item.link.label}
            </NewsLink>
          ) : null}
          {poster ? (
            <NewsLink url={poster.src} opensNewTab className="text-link news-link">
              {dict.home.viewAnnouncement}
            </NewsLink>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
