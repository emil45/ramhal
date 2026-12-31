import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { collectBookImages } from '@/lib/books/bookImages'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/locale/locale'
import { bookPrices } from '@/lib/shop/bookPrices'

import type { CoverPicture } from '@/components/storefront/CoverImage'
import type { Locale } from '@/lib/locale/locale'
import type { BookPrice } from '@/lib/shop/bookPrices'
import type { ExchangeRates } from '@/lib/shop/exchangeRates'
import type { Book, Media } from '@/payload-types'

export type CartBookColor = { id: string; name: string; cover: CoverPicture | null }

/** What the cart and the checkout show of a book, and what deciding whether it can be bought takes. */
export type CartBook = Pick<Book, 'id' | 'urlSlug' | 'bookLanguage' | 'inStock' | 'shippingUnits'> & {
  title: string
  categorySlug: string | null
  colors: CartBookColor[]
  cover: CoverPicture | null
  prices: BookPrice[]
}

function firstPicture(images: Media[]): CoverPicture | null {
  const [image] = images
  if (!image) return null
  const { alt, height, sizes, url, width } = image
  return { alt, height, sizes: { card: sizes?.card }, url, width }
}

/** The given books, or the whole catalogue: also what is out of stock, which a cart may hold from before. */
export async function findCartBooks(locale: Locale, rates: ExchangeRates, bookIds?: number[]): Promise<CartBook[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'books',
    locale,
    // Every line needs a name, so a title falls back to another language, as the catalogue's does.
    fallbackLocale: [DEFAULT_LOCALE, ...LOCALES],
    depth: 1,
    pagination: false,
    select: {
      urlSlug: true,
      title: true,
      displayTitle: true,
      bookLanguage: true,
      category: true,
      colors: true,
      cover: true,
      inStock: true,
      price: true,
      priceBeforeSale: true,
      shippingUnits: true,
    },
    where: bookIds ? { id: { in: bookIds } } : undefined,
  })

  return docs.map((book) => ({
    id: book.id,
    urlSlug: book.urlSlug,
    title: book.title ?? book.displayTitle ?? '',
    bookLanguage: book.bookLanguage,
    categorySlug: typeof book.category === 'object' ? (book.category?.slug ?? null) : null,
    colors: (book.colors ?? []).flatMap(({ id, images, name }) =>
      id ? [{ id, name, cover: firstPicture(collectBookImages(null, images)) }] : [],
    ),
    cover: firstPicture(collectBookImages(book.cover, [])),
    inStock: book.inStock,
    prices: bookPrices(book, rates),
    shippingUnits: book.shippingUnits,
  }))
}
