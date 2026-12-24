import { LightMotes } from '@/components/storefront/LightMotes'
import { NewsPoster } from '@/components/storefront/NewsPoster'
import { PageImage } from '@/components/storefront/blocks/PageImage'

import type { NewsItem } from '@/lib/content/homeStream'

type NewsPictureProps = {
  // Only the first item is in view as the page opens; the rest load after it.
  isFirst: boolean
  item: NewsItem
}

/** The picture side of the news stage. Artwork fills it to the edges; a poster,
 * whose wording must not be cut, stands whole on a paper ground. */
export function NewsPicture({ isFirst, item }: NewsPictureProps) {
  return (
    <div className="news-picture">
      <div className="news-picture-frame">
        {item.artwork ? (
          <>
            <PageImage
              media={item.artwork}
              alt=""
              fill
              sizes="(min-width: 900px) 60vw, 100vw"
              className="news-artwork"
              priority={isFirst}
            />
            <LightMotes />
          </>
        ) : (
          <NewsPoster item={item} isFirst={isFirst} />
        )}
      </div>
    </div>
  )
}
