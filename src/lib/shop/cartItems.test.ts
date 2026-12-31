import { describe, expect, it } from 'vitest'

import { addCartItem, clampCopies, countCopies, MAX_CART_LINES, MAX_COPIES_PER_LINE, setCartItemQuantity } from '@/lib/shop/cartItems'

const plain = { bookId: 1, colorId: null, quantity: 2 }
const brown = { bookId: 2, colorId: 'brown', quantity: 1 }
const white = { bookId: 2, colorId: 'white', quantity: 1 }

describe('addCartItem', () => {
  it('adds copies to the line of the same book and colour, and a line for another colour', () => {
    expect(addCartItem([plain, brown], { ...brown, quantity: 3 })).toEqual([plain, { ...brown, quantity: 4 }])
    expect(addCartItem([plain, brown], white)).toEqual([plain, brown, white])
  })

  it('never holds more copies of a line than the cookie allows', () => {
    expect(addCartItem([{ ...plain, quantity: MAX_COPIES_PER_LINE }], plain)).toEqual([{ ...plain, quantity: MAX_COPIES_PER_LINE }])
  })

  it('refuses a new line, but not more copies, once the cart is full', () => {
    const full = Array.from({ length: MAX_CART_LINES }, (_, index) => ({ bookId: index + 1, colorId: null, quantity: 1 }))
    expect(addCartItem(full, { bookId: 500, colorId: null, quantity: 1 })).toBeNull()
    expect(addCartItem(full, plain)?.[0]).toEqual({ ...plain, quantity: 3 })
  })
})

describe('setCartItemQuantity', () => {
  it('changes only the line of that book and colour', () => {
    expect(setCartItemQuantity([brown, white], { ...white, quantity: 5 })).toEqual([brown, { ...white, quantity: 5 }])
  })

  it('removes the line when no copies are left', () => {
    expect(setCartItemQuantity([brown, white], { ...brown, quantity: 0 })).toEqual([white])
  })

  it('does not add a line the cart does not have', () => {
    expect(setCartItemQuantity([brown], white)).toEqual([brown])
  })
})

describe('clampCopies', () => {
  it.each([[3, 3], [0, 1], [-2, 1], [2.7, 2], [Number.NaN, 1], [5000, MAX_COPIES_PER_LINE]])('reads %d as %d', (typed, copies) => {
    expect(clampCopies(typed)).toBe(copies)
  })
})

describe('countCopies', () => {
  it('counts copies, not lines', () => {
    expect(countCopies([plain, brown])).toBe(3)
    expect(countCopies([])).toBe(0)
  })
})
