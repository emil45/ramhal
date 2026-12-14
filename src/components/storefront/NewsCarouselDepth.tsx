'use client'

import { useEffect } from 'react'

import { useCarousel } from '@/components/ui/carousel'
import { posterDepth } from '@/lib/content/posterDepth'

/** Draws the posters beside the one in view smaller and fainter, following
 * the swipe or the arrow as it moves, so the next poster comes forward as the
 * current one recedes. It renders nothing itself. */
export function NewsCarouselDepth() {
  const { api } = useCarousel()

  useEffect(() => {
    if (!api) return
    let frame = 0

    const draw = () => {
      frame = 0
      const viewport = api.rootNode().getBoundingClientRect()
      const centre = viewport.left + viewport.width / 2
      for (const slide of api.slideNodes()) {
        const box = slide.getBoundingClientRect()
        const offset = (box.left + box.width / 2 - centre) / box.width
        const { scale, opacity } = posterDepth(offset)
        const poster = slide.firstElementChild
        if (poster instanceof HTMLElement) {
          // A neighbour shrinks towards the middle, so its edge still shows
          // beside the poster in front instead of drawing back off screen.
          poster.style.transformOrigin = offset > 0 ? 'left center' : 'right center'
          poster.style.transform = `scale(${scale})`
          poster.style.opacity = String(opacity)
        }
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    draw()
    api.on('scroll', schedule)
    api.on('reInit', schedule)
    api.on('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      api.off('scroll', schedule)
      api.off('reInit', schedule)
      api.off('resize', schedule)
    }
  }, [api])

  return null
}
