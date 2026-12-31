import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { MAX_CART_LINES, MAX_COPIES_PER_LINE } from '@/lib/shop/cartItems'

import type { CartItem } from '@/lib/shop/cartItems'

/** The cart the database holds for a session, within the limits of the cart cookie. */
export async function findLegacyCartItems(sessionId: string): Promise<CartItem[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'carts',
    where: { sessionId: { equals: sessionId } },
    depth: 0,
    limit: 1,
  })

  return (docs[0]?.items ?? [])
    .flatMap(({ book, colorId, quantity }) => {
      // Null once the book was deleted, which the generated type does not say.
      const bookId = typeof book === 'object' ? book?.id : book
      return bookId ? [{ bookId, colorId: colorId ?? null, quantity: Math.min(quantity, MAX_COPIES_PER_LINE) }] : []
    })
    .slice(0, MAX_CART_LINES)
}
