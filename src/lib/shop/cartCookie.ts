import { countCopies, MAX_CART_LINES, MAX_COPIES_PER_LINE } from '@/lib/shop/cartItems'

import type { CartItem } from '@/lib/shop/cartItems'

/**
 * Holds the visitor's whole cart, so that no page asks the database for it. A visitor without it has an empty
 * cart. Only the server writes it, because Safari deletes after a week what a page's own script stores; scripts
 * may read it, because the header counts the books without asking the server, and it holds nothing secret.
 */
export const CART_COOKIE = 'ramhal_cart'

export const CART_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180 // 180 days

// These two need no escaping in a cookie, which would make every one of them three characters long.
const LINE_SEPARATOR = '~'
const FIELD_SEPARATOR = '.'

// Nine digits at most: the database refuses to even look for a larger id.
const BOOK_ID = /^[1-9]\d{0,8}$/
const QUANTITY = /^[1-9]\d{0,2}$/
const COLOR_ID = /^[A-Za-z0-9-]{1,36}$/

export function isCartBookId(value: unknown): value is number {
  return typeof value === 'number' && BOOK_ID.test(String(value))
}

export function isCartColorId(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && COLOR_ID.test(value))
}

export function isCartQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_COPIES_PER_LINE
}

export function serializeCart(items: CartItem[]): string {
  return items
    .map(({ bookId, colorId, quantity }) => [bookId, quantity, ...(colorId === null ? [] : [colorId])].join(FIELD_SEPARATOR))
    .join(LINE_SEPARATOR)
}

/** Reads a cart back. The visitor can write anything into the cookie, so a line that is not a real one is dropped. */
export function parseCart(value: string | undefined): CartItem[] {
  const items = new Map<string, CartItem>()
  for (const line of (value ?? '').split(LINE_SEPARATOR, MAX_CART_LINES)) {
    const [bookId, quantity, colorId, ...rest] = line.split(FIELD_SEPARATOR)
    if (!BOOK_ID.test(bookId) || !QUANTITY.test(quantity ?? '') || rest.length > 0) continue
    if (colorId !== undefined && !COLOR_ID.test(colorId)) continue
    items.set(`${bookId}${FIELD_SEPARATOR}${colorId ?? ''}`, { bookId: Number(bookId), colorId: colorId ?? null, quantity: Number(quantity) })
  }
  return [...items.values()]
}

/** How many copies the cart in a page's `document.cookie` holds. */
export function countCartCopies(pageCookies: string): number {
  const prefix = `${CART_COOKIE}=`
  const cookie = pageCookies.split('; ').find((candidate) => candidate.startsWith(prefix))
  return countCopies(parseCart(cookie?.slice(prefix.length)))
}
