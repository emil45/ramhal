import { describe, expect, it } from 'vitest'

import { cartParcel, cartSubtotal, unitsUntilFreeShipping } from '@/lib/shop/cart'

const book = (amount: number, currency: string) => ({ prices: [{ amount, currency }] })

describe('cartParcel', () => {
  const DEFAULT_WEIGHT = 600

  it('counts books and weight across quantities, not lines', () => {
    const lines = [
      { book: { shippingUnits: 1, weightGrams: 450 }, quantity: 3 },
      { book: { shippingUnits: 1, weightGrams: 1200 }, quantity: 1 },
    ]
    expect(cartParcel(lines, DEFAULT_WEIGHT)).toEqual({ units: 4, weightGrams: 450 * 3 + 1200 })
  })

  it('counts a book nobody has weighed at the standard weight', () => {
    expect(cartParcel([{ book: { shippingUnits: 1, weightGrams: null }, quantity: 2 }], DEFAULT_WEIGHT)).toEqual({ units: 2, weightGrams: 1200 })
  })

  it('counts an unweighed set as the number of books it stands for', () => {
    expect(cartParcel([{ book: { shippingUnits: 7 }, quantity: 1 }], DEFAULT_WEIGHT)).toEqual({ units: 7, weightGrams: 4200 })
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

describe('unitsUntilFreeShipping', () => {
  it('counts down toward the threshold', () => {
    expect(unitsUntilFreeShipping({ freeAboveUnits: 10 }, 2)).toBe(8)
  })

  it('reaches exactly the threshold after adding the remaining units, per the definition of done', () => {
    // "adding two books, then eight more, shows the threshold being crossed"
    expect(unitsUntilFreeShipping({ freeAboveUnits: 10 }, 2)).toBe(8)
    expect(unitsUntilFreeShipping({ freeAboveUnits: 10 }, 10)).toBe(0)
  })

  it('never goes negative once past the threshold', () => {
    expect(unitsUntilFreeShipping({ freeAboveUnits: 10 }, 15)).toBe(0)
  })

  it('is null when the zone has no free-shipping threshold', () => {
    expect(unitsUntilFreeShipping({ freeAboveUnits: null }, 5)).toBeNull()
  })
})
