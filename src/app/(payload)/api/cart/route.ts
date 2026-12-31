import { NextResponse } from 'next/server'

import { isPurchasable } from '@/lib/books/availability'
import { chooseColor } from '@/lib/books/bookColors'
import { LOCALE_CONFIG } from '@/lib/locale/locale'
import { readAddToCartRequest, readCartQuantityRequest } from '@/lib/shop/cartChangeRequest'
import { addCartItem, setCartItemQuantity } from '@/lib/shop/cartItems'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'
import { getSavedShop } from '@/lib/shop/savedShop'
import { readCart, saveCart } from '@/lib/shop/serverCart'

type CartProblem = 'cart-full' | 'invalid-color' | 'invalid-request' | 'not-found' | 'not-purchasable' | 'ordering-closed'

function refuse(error: CartProblem, status: number): NextResponse {
  return NextResponse.json({ error }, { status })
}

/** Null when the body is not JSON. A form on another site cannot send this content type, so it cannot fill a cart. */
async function readJson(request: Request): Promise<unknown> {
  if (request.headers.get('content-type') !== 'application/json') return null
  return request.json().catch(() => null)
}

/**
 * Adds copies of a book to the visitor's cart. The button is shown only for a book that can be bought, but this is
 * the gate that keeps every other one out: a colour is required exactly when the book has colours, and both are
 * checked against the shop as it is now, not as the page last showed it.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const added = readAddToCartRequest(await readJson(request))
  if (!added) return refuse('invalid-request', 400)
  const { item, locale } = added
  if (!isOnlineOrderingOpen(locale)) return refuse('ordering-closed', 409)

  const { books } = await getSavedShop(locale)
  const book = books.find(({ id }) => id === item.bookId)
  if (!book) return refuse('not-found', 404)
  if (!isPurchasable(book, LOCALE_CONFIG[locale].currency)) return refuse('not-purchasable', 409)
  if (!chooseColor(book.colors, item.colorId).ok) return refuse('invalid-color', 409)

  const items = addCartItem(await readCart(), item)
  if (!items) return refuse('cart-full', 409)

  await saveCart(items)
  return NextResponse.json({ ok: true })
}

/** Sets how many copies a line of the cart has; none removes it. */
export async function PUT(request: Request): Promise<NextResponse> {
  const change = readCartQuantityRequest(await readJson(request))
  if (!change) return refuse('invalid-request', 400)

  await saveCart(setCartItemQuantity(await readCart(), change))
  return NextResponse.json({ ok: true })
}
