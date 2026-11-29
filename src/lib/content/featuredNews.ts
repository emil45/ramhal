import type { NewsItem } from '@/lib/content/homeStream'

export type FeaturedNews = {
  featured: NewsItem | null
  rest: NewsItem[]
}

/** The first item in the stream with a poster leads the homepage at full size;
 * every other item, in stream order, follows it as a card. An item without an
 * image cannot lead, because the lead is the poster itself. */
export function splitFeaturedNews(news: NewsItem[]): FeaturedNews {
  const featuredIndex = news.findIndex((item) => item.image !== null)
  if (featuredIndex === -1) return { featured: null, rest: news }
  return {
    featured: news[featuredIndex],
    rest: news.filter((_, index) => index !== featuredIndex),
  }
}
