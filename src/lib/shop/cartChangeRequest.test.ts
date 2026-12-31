import { describe, expect, it } from 'vitest'

import { readAddToCartRequest, readCartQuantityRequest } from '@/lib/shop/cartChangeRequest'

const item = { bookId: 12, colorId: null, quantity: 2 }

describe('readAddToCartRequest', () => {
  it('reads a book, its colour, the copies and the language', () => {
    expect(readAddToCartRequest({ ...item, locale: 'he' })).toEqual({ item, locale: 'he' })
  })

  it.each([
    null,
    'text',
    item,
    { ...item, locale: 'de' },
    { ...item, locale: 'he', quantity: 0 },
    { ...item, locale: 'he', quantity: 1.5 },
    { ...item, locale: 'he', quantity: 1000 },
    { ...item, locale: 'he', quantity: '2' },
    { ...item, locale: 'he', bookId: -1 },
    { ...item, locale: 'he', colorId: 'a.b~7' },
  ])('refuses %j', (body) => {
    expect(readAddToCartRequest(body)).toBeNull()
  })
})

describe('readCartQuantityRequest', () => {
  it('accepts zero, which removes the line', () => {
    expect(readCartQuantityRequest({ ...item, quantity: 0 })).toEqual({ ...item, quantity: 0 })
  })

  it.each([{ ...item, quantity: -1 }, { ...item, quantity: 0.5 }, { bookId: 12, quantity: 1 }])('refuses %j', (body) => {
    expect(readCartQuantityRequest(body)).toBeNull()
  })
})
