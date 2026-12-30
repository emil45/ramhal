import { describe, expect, it } from 'vitest'

import { bookPrices } from '@/lib/shop/bookPrices'

const rates = { USD: 3.2, EUR: 3.5 }

describe('bookPrices', () => {
  it('gives the shekel price in every currency', () => {
    expect(bookPrices({ price: 80 }, rates)).toEqual([
      { currency: 'ILS', amount: 80, compareAtAmount: null },
      { currency: 'EUR', amount: 23, compareAtAmount: null },
      { currency: 'USD', amount: 25, compareAtAmount: null },
    ])
  })

  it('converts the price before a sale the same way', () => {
    expect(bookPrices({ price: 80, priceBeforeSale: 96 }, rates)).toContainEqual({ currency: 'USD', amount: 25, compareAtAmount: 30 })
  })

  it('gives a book without a price none in any currency', () => {
    expect(bookPrices({ price: null }, rates)).toEqual([])
    expect(bookPrices({}, rates)).toEqual([])
  })
})
