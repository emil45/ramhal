import Image from 'next/image'

import { AfterPageLoad } from '@/components/storefront/AfterPageLoad'
import { NewsDetails } from '@/components/storefront/NewsDetails'
import { NewsPicture } from '@/components/storefront/NewsPicture'
import { NewsShowcaseTabs } from '@/components/storefront/NewsShowcaseTabs'
import { TabsLayer, TabsList, TabsTrigger } from '@/components/ui/tabs'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { NewsItem } from '@/lib/content/homeStream'
import type { Locale } from '@/lib/locale/locale'

type NewsShowcaseProps = {
  dict: Dictionary
  intlTag: string
  items: NewsItem[]
  locale: Locale
}

function tabValue(item: NewsItem): string {
  return `${item.kind}-${item.id}`
}

/** The news that opens the homepage: one item on a stage of picture and words,
 * and every item named beneath it, so a visitor sees at once what there is. It
 * moves through them by itself until the visitor chooses one. */
export function NewsShowcase({ dict, intlTag, items, locale }: NewsShowcaseProps) {
  return (
    <section id="news" className="home-news" aria-label={dict.home.updatesTitle}>
      <NewsShowcaseTabs
        values={items.map(tabValue)}
        pauseLabel={dict.home.pauseNews}
        playLabel={dict.home.playNews}
      >
        {items.length > 1 ? (
          <TabsList className="news-index" aria-label={dict.home.updatesTitle}>
            {items.map((item) => {
              const picture = item.artwork ?? item.image
              const thumbnail = picture?.sizes?.thumbnail?.url ?? picture?.url
              const when = [item.days, item.time].filter(Boolean).join(' · ')
              return (
                <TabsTrigger key={tabValue(item)} value={tabValue(item)} className="news-index-item">
                  {thumbnail ? (
                    <span className="news-index-thumbnail">
                      <Image src={thumbnail} alt="" fill sizes="96px" className="object-cover" />
                    </span>
                  ) : null}
                  <span className="news-index-text">
                    {when ? <span className="news-index-when">{when}</span> : null}
                    <span className="news-index-title">{item.title}</span>
                  </span>
                </TabsTrigger>
              )
            })}
          </TabsList>
        ) : null}
        {items.map((item, index) => (
          <TabsLayer key={tabValue(item)} value={tabValue(item)} className="news-panel">
            {index === 0 ? (
              <NewsPicture item={item} isFirst />
            ) : (
              <AfterPageLoad>
                <NewsPicture item={item} isFirst={false} />
              </AfterPageLoad>
            )}
            <NewsDetails item={item} dict={dict} locale={locale} intlTag={intlTag} />
          </TabsLayer>
        ))}
      </NewsShowcaseTabs>
    </section>
  )
}
