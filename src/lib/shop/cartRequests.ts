import { announceCartChange } from '@/lib/shop/cartEvents'

import type { CartItem, CartItemKey } from '@/lib/shop/cartItems'
import type { Locale } from '@/lib/locale/locale'

const CART_API_PATH = '/api/cart'

let previousRequest: Promise<unknown> = Promise.resolve()

/**
 * Sends one change at a time. Each request carries the cart as the browser has it, so two sent together would each
 * answer with a cart that lacks the other's change.
 */
async function sendCartChange(path: string, method: 'POST' | 'PUT', body: unknown): Promise<boolean> {
  const send = () => fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  // Whoever sent the earlier change hears of its failure; it must not stop this one.
  const request = previousRequest.then(send, send)
  previousRequest = request

  const { ok } = await request
  if (ok) announceCartChange()
  return ok
}

/** Whether the book was added. */
export function addToCart(item: CartItem, locale: Locale): Promise<boolean> {
  return sendCartChange(CART_API_PATH, 'POST', { ...item, locale })
}

export function updateCartQuantity(item: CartItem): Promise<boolean> {
  return sendCartChange(CART_API_PATH, 'PUT', item)
}

export function removeFromCart({ bookId, colorId }: CartItemKey): Promise<boolean> {
  return updateCartQuantity({ bookId, colorId, quantity: 0 })
}

/** Moves a cart the database still holds into the cookie. */
export function carryOverLegacyCart(): Promise<boolean> {
  return sendCartChange(`${CART_API_PATH}/carry-over`, 'POST', {})
}
