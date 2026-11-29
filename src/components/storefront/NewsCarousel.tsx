import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { NewsCard } from '@/components/storefront/NewsCard'

import type { NewsItem } from '@/lib/content/homeStream'
import type { Locale } from '@/lib/locale/locale'

type NewsCarouselProps = {
  imageLabel: string
  intlTag: string
  items: NewsItem[]
  label: string
  locale: Locale
  nextLabel: string
  previousLabel: string
}

/** The news that does not lead the page, as a row a phone swipes through and a
 * desktop steps through with arrows. It never moves on its own. */
export function NewsCarousel({ imageLabel, intlTag, items, label, locale, nextLabel, previousLabel }: NewsCarouselProps) {
  return (
    <Carousel aria-label={label} opts={{ align: 'start', direction: locale === 'he' ? 'rtl' : 'ltr' }}>
      <CarouselContent>
        {items.map((item) => (
          <CarouselItem key={`${item.kind}-${item.id}`} className="basis-[85%] sm:basis-1/2 lg:basis-1/3">
            <NewsCard item={item} locale={locale} intlTag={intlTag} imageLabel={imageLabel} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious label={previousLabel} className="news-carousel-control" />
      <CarouselNext label={nextLabel} className="news-carousel-control" />
    </Carousel>
  )
}
