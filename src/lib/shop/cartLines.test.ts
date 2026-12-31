import { describe, expect, it } from 'vitest'

import { toCartLines } from '@/lib/shop/cartLines'

import type { CartBook } from '@/lib/shop/cartBooksData'

const brown = { id: 'brown', name: 'חום', cover: null }
const book: CartBook = {
  id: 1,
  urlSlug: 'derech-hashem',
  title: 'דרך ה׳',
  bookLanguage: 'he',
  categorySlug: null,
  colors: [brown],
  cover: null,
  inStock: true,
  prices: [],
  shippingUnits: 1,
}

describe('toCartLines', () => {
  it('puts the book and the chosen colour beside each item, in the order they were added', () => {
    const other = { ...book, id: 2, colors: [] }
    const { lines } = toCartLines([{ bookId: 2, colorId: null, quantity: 1 }, { bookId: 1, colorId: 'brown', quantity: 3 }], [book, other])
    expect(lines).toEqual([
      { bookId: 2, colorId: null, quantity: 1, book: other, color: null },
      { bookId: 1, colorId: 'brown', quantity: 3, book, color: brown },
    ])
  })

  it('keeps a line whose colour is no longer offered, with the colour it was added in, so that it can be removed', () => {
    const { lines } = toCartLines([{ bookId: 1, colorId: 'white', quantity: 1 }], [book])
    expect(lines).toMatchObject([{ colorId: 'white', color: null }])
  })

  it('sets aside an item whose book was deleted', () => {
    expect(toCartLines([{ bookId: 9, colorId: 'brown', quantity: 1 }], [book])).toEqual({ lines: [], missing: [{ bookId: 9, colorId: 'brown' }] })
  })
})
