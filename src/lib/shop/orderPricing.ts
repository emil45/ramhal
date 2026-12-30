import { cartBookCount, cartSubtotal } from '@/lib/shop/cart'
import { isOutOfStock, isPurchasable } from '@/lib/books/availability'
import { roundMoney, selectPrice } from '@/lib/shop/price'
import { rateUsedFor } from '@/lib/shop/exchangeRates'
import { deliveryOptions } from '@/lib/shop/shipping'

import type { Currency } from '@/lib/shop/currency'
import type { DeliveryMethod } from '@/lib/shop/deliveryMethod'
import type { ExchangeRates } from '@/lib/shop/exchangeRates'
import type { ShippingRules } from '@/lib/shop/shipping'

export type PricingBook = {
  id: number
  title: string
  prices: { amount: number; currency: string }[]
  shippingUnits: number
  inStock?: boolean | null
}

export type PricingLine = {
  book: PricingBook
  quantity: number
}

/** What was sold, frozen at the moment of sale — never a reference to the
 * book's current price. */
export type OrderLineSnapshot = {
  bookId: number
  title: string
  unitPrice: number
  currency: Currency
  quantity: number
  shippingUnits: number
}

export type PricedOrder = {
  currency: Currency
  lines: OrderLineSnapshot[]
  subtotal: number
  shippingCost: number
  total: number
  /** Shekels per unit of `currency` when the order was placed; null for an order in shekels. */
  exchangeRate: number | null
  shippingZone: string
  destinationCountry: string
  deliveryMethod: DeliveryMethod
}

/** Expected business failures, returned rather than thrown so the caller can
 * show the customer a message that names the book. */
export type CheckoutProblem =
  | { kind: 'empty-cart' }
  | { kind: 'book-not-purchasable'; bookTitle: string }
  | { kind: 'book-out-of-stock'; bookTitle: string }
  | { kind: 'book-color-unavailable'; bookTitle: string }
  | { kind: 'destination-not-served' }
  | { kind: 'delivery-not-available' }

export type PricingResult = { ok: true; order: PricedOrder } | { ok: false; problem: CheckoutProblem }

/**
 * Builds the order from the database's numbers — current prices, current
 * stock, the shipping rules — and nothing the customer's browser sent. Every
 * amount on the result is derived here, so a tampered client total has
 * nothing to tamper with; the caller compares what the customer was shown
 * against `total` to catch a price that changed in the meantime.
 */
export function priceOrder(input: {
  currency: Currency
  destinationCountry: string
  deliveryMethod: DeliveryMethod
  lines: PricingLine[]
  rates: ExchangeRates
  shippingRules: ShippingRules
}): PricingResult {
  const { currency, deliveryMethod, destinationCountry, lines, rates, shippingRules } = input

  if (lines.length === 0) return { ok: false, problem: { kind: 'empty-cart' } }

  for (const { book } of lines) {
    if (isOutOfStock(book)) return { ok: false, problem: { kind: 'book-out-of-stock', bookTitle: book.title } }
    if (!isPurchasable(book, currency)) {
      return { ok: false, problem: { kind: 'book-not-purchasable', bookTitle: book.title } }
    }
  }

  const shipment = {
    countryCode: destinationCountry,
    bookCount: cartBookCount(lines),
    subtotalInShekels: cartSubtotal(lines, 'ILS'),
  }
  const options = deliveryOptions(shippingRules, shipment, currency, rates)
  if (options.length === 0) return { ok: false, problem: { kind: 'destination-not-served' } }

  const delivery = options.find((option) => option.method === deliveryMethod)
  if (!delivery) return { ok: false, problem: { kind: 'delivery-not-available' } }

  const snapshots = lines.map(({ book, quantity }): OrderLineSnapshot => {
    const unitPrice = selectPrice(book, currency)
    if (unitPrice === null) {
      throw new Error(`Book ${book.id} passed the purchasability check but has no ${currency} price.`)
    }
    return {
      bookId: book.id,
      title: book.title,
      unitPrice,
      currency,
      quantity,
      shippingUnits: book.shippingUnits,
    }
  })

  const subtotal = roundMoney(snapshots.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0))
  const shippingCost = delivery.amount

  return {
    ok: true,
    order: {
      currency,
      lines: snapshots,
      subtotal,
      shippingCost,
      total: roundMoney(subtotal + shippingCost),
      exchangeRate: rateUsedFor(currency, rates),
      shippingZone: delivery.zoneName,
      destinationCountry,
      deliveryMethod,
    },
  }
}
