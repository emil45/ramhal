import { describe, expect, it } from 'vitest'

import { hasLegacyCart } from './legacyCart'

describe('hasLegacyCart', () => {
  it('is false for a visitor who has no cart in the database', () => {
    expect(hasLegacyCart('')).toBe(false)
    expect(hasLegacyCart('theme=light; ramhal_cart=12.1')).toBe(false)
    expect(hasLegacyCart('not_ramhal_has_cart=1')).toBe(false)
  })

  it('is true wherever the mark stands among the cookies', () => {
    expect(hasLegacyCart('theme=light; ramhal_has_cart=1; other=1')).toBe(true)
  })
})
