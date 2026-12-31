import 'server-only'

import { cookies } from 'next/headers'

import { readServerUrl } from '@/lib/platform/serverUrl'
import { CART_COOKIE, CART_COOKIE_MAX_AGE_SECONDS, parseCart, serializeCart } from '@/lib/shop/cartCookie'
import { LEGACY_CART_COOKIE, LEGACY_CART_MARK_COOKIE } from '@/lib/shop/legacyCart'
import { findLegacyCartItems } from '@/lib/shop/legacyCartData'

import type { CartItem } from '@/lib/shop/cartItems'

/** What the visitor's cart holds. The database is asked only for a cart that is still kept there. */
export async function readCart(): Promise<CartItem[]> {
  const store = await cookies()
  const cart = store.get(CART_COOKIE)
  if (cart) return parseCart(cart.value)

  const legacySessionId = store.get(LEGACY_CART_COOKIE)?.value
  return legacySessionId ? findLegacyCartItems(legacySessionId) : []
}

/**
 * Only callable from a Route Handler. A Server Action could write the cookie too, but Next.js then renders the
 * whole page the visitor is on again, and that asks the database for it.
 */
export async function saveCart(items: CartItem[]): Promise<void> {
  const store = await cookies()
  if (items.length === 0) {
    store.delete(CART_COOKIE)
  } else {
    store.set(CART_COOKIE, serializeCart(items), {
      maxAge: CART_COOKIE_MAX_AGE_SECONDS,
      path: '/',
      sameSite: 'lax',
      secure: readServerUrl().startsWith('https://'),
    })
  }
  if (store.has(LEGACY_CART_COOKIE)) store.delete(LEGACY_CART_COOKIE)
  if (store.has(LEGACY_CART_MARK_COOKIE)) store.delete(LEGACY_CART_MARK_COOKIE)
}
