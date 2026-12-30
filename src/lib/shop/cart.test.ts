import { describe, expect, it } from 'vitest'

import { cartBookCount, cartSubtotal } from '@/lib/shop/cart'

const book = (amount: number, currency: string) => ({ prices: [{ amount, currency }] })

describe('cartBookCount', () => {
  it('counts copies, not lines, and a set as the volumes it stands for', () => {
    const lines = [
      { book: { shippingUnits: 1 }, quantity: 3 },
      { book: { shippingUnits: 7 }, quantity: 2 },
    ]
    expect(cartBookCount(lines)).toBe(17)
  })
})

describe('cartSubtotal', () => {
  it('sums price × quantity in the requested currency', () => {
    const lines = [
      { book: book(5500, 'ILS'), quantity: 2 },
      { book: book(3000, 'ILS'), quantity: 1 },
    ]
    expect(cartSubtotal(lines, 'ILS')).toBe(5500 * 2 + 3000)
  })

  it('contributes 0 for a line with no price in that currency', () => {
    const lines = [{ book: book(5500, 'ILS'), quantity: 2 }]
    expect(cartSubtotal(lines, 'EUR')).toBe(0)
  })
})
