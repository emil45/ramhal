'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Children } from 'react'

import { Button } from '@/components/ui/button'
import { useCarousel } from '@/components/ui/carousel'

import type { ReactNode } from 'react'

type NewsCarouselFooterProps = {
  // One caption per poster, in the posters' order.
  children: ReactNode
  nextLabel: string
  ofLabel: string
  previousLabel: string
}

/** Below the posters: a brass rule marking which poster is in view, the
 * caption of that poster, and a quiet pager, "1 / 3" between two arrows. */
export function NewsCarouselFooter({ children, nextLabel, ofLabel, previousLabel }: NewsCarouselFooterProps) {
  const { api, canScrollNext, canScrollPrev, scrollNext, scrollPrev } = useCarousel()
  const captions = Children.toArray(children)
  const selected = api?.selectedScrollSnap() ?? 0
  const hasPager = captions.length > 1

  return (
    <div className="news-carousel-footer">
      {hasPager ? (
        <div className="news-carousel-progress" aria-hidden>
          {captions.map((_, index) => (
            <span key={index} data-active={index === selected ? '' : undefined} />
          ))}
        </div>
      ) : null}
      <div className="news-caption-region" aria-live="polite">{captions[selected]}</div>
      {hasPager ? (
        <div className="news-carousel-pager">
          <Button variant="ghost" size="icon" onClick={scrollPrev} disabled={!canScrollPrev} aria-label={previousLabel}>
            <ChevronLeft aria-hidden strokeWidth={1.25} className="rtl:rotate-180" />
          </Button>
          <p className="news-carousel-count">
            <span>{selected + 1}</span>
            <span aria-hidden> / </span>
            <span className="sr-only"> {ofLabel} </span>
            <span>{captions.length}</span>
          </p>
          <Button variant="ghost" size="icon" onClick={scrollNext} disabled={!canScrollNext} aria-label={nextLabel}>
            <ChevronRight aria-hidden strokeWidth={1.25} className="rtl:rotate-180" />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
