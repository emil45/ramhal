import { describe, expect, it } from 'vitest'

import { hasCart } from './cartCookie'

describe('hasCart', () => {
  it('is false for a visitor who never added a book', () => {
    expect(hasCart('')).toBe(false)
    expect(hasCart('theme=light; other=1')).toBe(false)
  })

  it('is true wherever the mark stands among the cookies', () => {
    expect(hasCart('ramhal_has_cart=1')).toBe(true)
    expect(hasCart('theme=light; ramhal_has_cart=1; other=1')).toBe(true)
  })

  it('is not fooled by a cookie whose name ends the same way', () => {
    expect(hasCart('not_ramhal_has_cart=1')).toBe(false)
  })
})
