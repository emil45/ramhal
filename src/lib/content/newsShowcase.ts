import type { NewsItem } from '@/lib/content/homeStream'

/** The homepage tells its news in pictures: an item with neither artwork nor a
 * poster is not shown. The rest keep stream order, so the newest opens. */
export function selectNewsShowcase(news: NewsItem[]): NewsItem[] {
  return news.filter((item) => item.artwork !== null || item.image !== null)
}
