import { isLocale } from '@/lib/locale/locale'
import { isCartBookId, isCartColorId, isCartQuantity } from '@/lib/shop/cartCookie'

import type { Locale } from '@/lib/locale/locale'
import type { CartItem } from '@/lib/shop/cartItems'

export type AddToCartRequest = { item: CartItem; locale: Locale }

function readItemKey(body: unknown): { bookId: number; colorId: string | null; quantity: unknown } | null {
  if (typeof body !== 'object' || body === null || !('bookId' in body) || !('colorId' in body) || !('quantity' in body)) return null
  const { bookId, colorId, quantity } = body
  return isCartBookId(bookId) && isCartColorId(colorId) ? { bookId, colorId, quantity } : null
}

/** Reads what a page sent to add a book. Null for anything the site's own pages do not send. */
export function readAddToCartRequest(body: unknown): AddToCartRequest | null {
  const item = readItemKey(body)
  if (!item || !isCartQuantity(item.quantity)) return null
  if (typeof body !== 'object' || body === null || !('locale' in body)) return null
  const { locale } = body
  if (typeof locale !== 'string' || !isLocale(locale)) return null
  return { item: { ...item, quantity: item.quantity }, locale }
}

/** Reads what a page sent to change a line's number of copies; zero removes the line. */
export function readCartQuantityRequest(body: unknown): CartItem | null {
  const item = readItemKey(body)
  if (!item || (item.quantity !== 0 && !isCartQuantity(item.quantity))) return null
  return { ...item, quantity: item.quantity }
}
