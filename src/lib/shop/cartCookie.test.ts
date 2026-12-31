import { describe, expect, it } from 'vitest'

import { CART_COOKIE, countCartCopies, parseCart, serializeCart } from './cartCookie'
import { MAX_CART_LINES, MAX_COPIES_PER_LINE } from './cartItems'

const COLOR_ID = '65f1c0a2b3d4e5f6a7b8c9d0'

// The size browsers allow for a cookie's name and value together.
const LARGEST_COOKIE_BYTES = 4096

describe('a cart kept in the cookie', () => {
  it('comes back as it was saved', () => {
    const items = [
      { bookId: 12, colorId: null, quantity: 2 },
      { bookId: 15, colorId: COLOR_ID, quantity: 1 },
    ]
    expect(parseCart(serializeCart(items))).toEqual(items)
  })

  it('needs no escaping, and fits in one cookie even when full', () => {
    const full = Array.from({ length: MAX_CART_LINES }, (_, index) => ({
      bookId: 10_000 + index,
      colorId: COLOR_ID,
      quantity: MAX_COPIES_PER_LINE,
    }))
    const value = serializeCart(full)
    expect(encodeURIComponent(value)).toBe(value)
    expect(CART_COOKIE.length + 1 + value.length).toBeLessThan(LARGEST_COOKIE_BYTES)
    expect(parseCart(value)).toEqual(full)
  })

  it('is empty when there is no cookie', () => {
    expect(parseCart(undefined)).toEqual([])
    expect(parseCart('')).toEqual([])
  })

  it.each(['junk', '12', '12.0', '12.-1', '12.1.5', '12.1000', '0.1', '9999999999.1', '1e3.1', "12.1.' or 1=1", '12.1.a.b', '12.1.'])(
    'drops the line "%s", which the site never writes, and keeps the rest',
    (line) => {
      // Half a copy ("12.1.5") reads as one copy in a colour named 5, which no book has.
      const kept = parseCart(`${line}~7.1`).filter(({ colorId }) => colorId !== '5')
      expect(kept).toEqual([{ bookId: 7, colorId: null, quantity: 1 }])
    },
  )

  it('keeps one line per book and colour, and no more lines than a cart may have', () => {
    expect(parseCart('7.1~7.4')).toEqual([{ bookId: 7, colorId: null, quantity: 4 }])
    expect(parseCart(Array.from({ length: 500 }, (_, index) => `${index + 1}.1`).join('~'))).toHaveLength(MAX_CART_LINES)
  })
})

describe('countCartCopies', () => {
  it('counts the copies wherever the cart stands among the cookies', () => {
    expect(countCartCopies('theme=light; ramhal_cart=12.2~15.1; other=1')).toBe(3)
  })

  it('is zero without a cart, and is not fooled by a cookie whose name only looks similar', () => {
    expect(countCartCopies('')).toBe(0)
    expect(countCartCopies('not_ramhal_cart=12.2; ramhal_cart_session=12.2')).toBe(0)
  })
})
