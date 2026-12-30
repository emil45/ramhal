import type { Media } from '@/payload-types'

/** The pictures a news item was given in one language. */
type NewsPictures = {
  id: string | number
  artwork?: number | Media | null
  image?: number | Media | null
  mobileImage?: number | Media | null
}

/**
 * News in one language, with the Hebrew pictures wherever that language was
 * given none of its own. The pictures of an item are taken all together from
 * one language: field by field, a French poster would lose to the Hebrew
 * photograph, which the homepage prefers to any poster.
 */
export function withHebrewPictures<Item extends NewsPictures>(news: Item[], newsInHebrew: NewsPictures[]): Item[] {
  const hebrewById = new Map(newsInHebrew.map((item) => [item.id, item]))
  return news.map((item) => {
    const hebrew = hebrewById.get(item.id)
    if (item.artwork || item.image || !hebrew) return item
    return { ...item, artwork: hebrew.artwork, image: hebrew.image, mobileImage: hebrew.mobileImage }
  })
}
