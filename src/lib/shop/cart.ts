import { roundMoney, selectPrice } from '@/lib/shop/price'

import type { Currency } from '@/lib/shop/currency'

type CartLine = {
  book: { prices: { amount: number; currency: string }[] }
  quantity: number
}

/** How many books the cart counts as when it is posted. A set counts as the
 * number of volumes it stands for, not as one book. */
export function cartBookCount(lines: { book: { shippingUnits: number }; quantity: number }[]): number {
  return lines.reduce((sum, { book, quantity }) => sum + book.shippingUnits * quantity, 0)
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
