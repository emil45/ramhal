import type { NewsItem } from '@/lib/content/homeStream'

/** Homepage news is told in posters: an item without an image is not shown.
 * The posters keep stream order, so the newest leads the row. */
export function selectNewsPosters(news: NewsItem[]): NewsItem[] {
  return news.filter((item) => item.image !== null)
}
