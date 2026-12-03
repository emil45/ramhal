import { NewsPoster } from '@/components/storefront/NewsPoster'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'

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

/** Every news poster at full size, one at a time: a phone swipes and sees the
 * edge of the next poster, a desktop steps with arrows. It never moves on its own. */
export function NewsCarousel({ imageLabel, intlTag, items, label, locale, nextLabel, previousLabel }: NewsCarouselProps) {
  return (
    <Carousel aria-label={label} opts={{ align: 'center', direction: locale === 'he' ? 'rtl' : 'ltr' }}>
      <CarouselContent>
        {items.map((item, index) => (
          <CarouselItem key={`${item.kind}-${item.id}`} className={items.length > 1 ? 'news-carousel-slide' : undefined}>
            <NewsPoster
              item={item}
              locale={locale}
              intlTag={intlTag}
              imageLabel={imageLabel}
              isFirst={index === 0}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      {items.length > 1 ? (
        <>
          <CarouselPrevious label={previousLabel} className="news-carousel-control" />
          <CarouselNext label={nextLabel} className="news-carousel-control" />
        </>
      ) : null}
    </Carousel>
  )
}
