import { CURRENCIES } from './currency.ts'
import { convertFromShekels } from './exchangeRates.ts'

import type { Currency } from '@/lib/shop/currency'
import type { ExchangeRates } from '@/lib/shop/exchangeRates'

/** What a book's editor enters: shekels only. */
type ShekelPricedBook = {
  price?: number | null
  priceBeforeSale?: number | null
}

export type BookPrice = {
  currency: Currency
  amount: number
  /** The price before a sale, shown crossed out; null when there is no sale. */
  compareAtAmount: number | null
}

/**
 * A book's price in every currency the shop sells in, all worked out from its
 * one shekel price. Every page, the cart and the order read prices through
 * this, so they cannot disagree. A book with no price has none in any currency.
 */
export function bookPrices(book: ShekelPricedBook, rates: ExchangeRates): BookPrice[] {
  const { price, priceBeforeSale } = book
  if (typeof price !== 'number') return []

  return CURRENCIES.map((currency) => ({
    currency,
    amount: convertFromShekels(price, currency, rates),
    compareAtAmount: typeof priceBeforeSale === 'number' ? convertFromShekels(priceBeforeSale, currency, rates) : null,
  }))
}
