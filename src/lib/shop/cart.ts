import { roundMoney, selectPrice } from '@/lib/shop/price'

import type { Currency } from '@/lib/shop/currency'
import type { Parcel, ShippingZone } from '@/lib/shop/shipping'

type PostedBook = { shippingUnits: number; weightGrams?: number | null }

type PostedLine = { book: PostedBook; quantity: number }

type CartLine = {
  book: { prices: { amount: number; currency: string }[] }
  quantity: number
}

/** What a book weighs for shipping. One nobody has weighed counts as the
 * standard weight for each book in it, so an unweighed seven-volume set is not
 * posted at the price of a single book. */
function bookWeightGrams(book: PostedBook, defaultBookWeightGrams: number): number {
  return book.weightGrams ?? book.shippingUnits * defaultBookWeightGrams
}

/** The cart as something to post: how many books it counts as, for free
 * shipping, and what it weighs, for the price. */
export function cartParcel(lines: PostedLine[], defaultBookWeightGrams: number): Parcel {
  return {
    units: lines.reduce((sum, { book, quantity }) => sum + book.shippingUnits * quantity, 0),
    weightGrams: lines.reduce((sum, { book, quantity }) => sum + bookWeightGrams(book, defaultBookWeightGrams) * quantity, 0),
  }
}

/**
 * Sums each line's price in the given currency. A line whose book has no
 * price in this currency contributes 0 rather than throwing — the cart
 * itself only ever holds purchasable lines (see the "add to cart" action,
 * which refuses to add a book that isn't), so this is defence in depth, not
 * the mechanism that enforces purchasability.
 */
export function cartSubtotal(lines: CartLine[], currency: Currency): number {
  return roundMoney(lines.reduce((sum, line) => sum + (selectPrice(line.book, currency) ?? 0) * line.quantity, 0))
}

/**
 * How many more shipping units would cross this zone's free-shipping
 * threshold — null when the zone has no such threshold, 0 once it's already
 * crossed. Drives the "another N books and shipping is free" nudge.
 */
export function unitsUntilFreeShipping(zone: Pick<ShippingZone, 'freeAboveUnits'>, currentUnits: number): number | null {
  if (zone.freeAboveUnits === null) return null
  return Math.max(0, zone.freeAboveUnits - currentUnits)
}
