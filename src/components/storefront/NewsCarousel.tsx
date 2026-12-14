import { NewsCaption } from '@/components/storefront/NewsCaption'
import { NewsCarouselDepth } from '@/components/storefront/NewsCarouselDepth'
import { NewsCarouselFooter } from '@/components/storefront/NewsCarouselFooter'
import { NewsPoster } from '@/components/storefront/NewsPoster'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

import type { NewsItem } from '@/lib/content/homeStream'
import type { Locale } from '@/lib/locale/locale'

type NewsCarouselProps = {
  imageLabel: string
  intlTag: string
  items: NewsItem[]
  label: string
  locale: Locale
  nextLabel: string
  ofLabel: string
  previousLabel: string
}

/** Every news poster at full size, one in front and its neighbours receding
 * at the edges: a phone swipes, any screen steps with the pager under the
 * poster. It never moves on its own. */
export function NewsCarousel({
  imageLabel,
  intlTag,
  items,
  label,
  locale,
  nextLabel,
  ofLabel,
  previousLabel,
}: NewsCarouselProps) {
  return (
    <Carousel
      aria-label={label}
      className="news-carousel"
      opts={{ align: 'center', containScroll: false, direction: locale === 'he' ? 'rtl' : 'ltr' }}
    >
      <CarouselContent>
        {items.map((item, index) => (
          <CarouselItem key={`${item.kind}-${item.id}`} className="news-carousel-slide">
            <NewsPoster item={item} imageLabel={imageLabel} isFirst={index === 0} />
          </CarouselItem>
        ))}
      </CarouselContent>
      {items.length > 1 ? <NewsCarouselDepth /> : null}
      <NewsCarouselFooter previousLabel={previousLabel} nextLabel={nextLabel} ofLabel={ofLabel}>
        {items.map((item) => (
          <NewsCaption key={`${item.kind}-${item.id}`} item={item} locale={locale} intlTag={intlTag} />
        ))}
      </NewsCarouselFooter>
    </Carousel>
  )
}
