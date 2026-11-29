import type { NewsItem } from '@/lib/content/homeStream'

export type FeaturedNews = {
  featured: NewsItem | null
  rest: NewsItem[]
}

/** Homepage news is told in posters: an item without an image is not shown.
 * The first poster in the stream leads the page at full size, and the others
 * follow it, in stream order, as cards. */
export function splitFeaturedNews(news: NewsItem[]): FeaturedNews {
  const [featured = null, ...rest] = news.filter((item) => item.image !== null)
  return { featured, rest }
}
