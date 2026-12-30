import { describe, expect, it } from 'vitest'

import { convertFromShekels, rateUsedFor } from '@/lib/shop/exchangeRates'

const rates = { USD: 3.2, EUR: 3.5 }

describe('convertFromShekels', () => {
  it('leaves shekels exactly as they are', () => {
    expect(convertFromShekels(79.9, 'ILS', rates)).toBe(79.9)
  })

  it('rounds up to a whole dollar or euro', () => {
    expect(convertFromShekels(81, 'USD', rates)).toBe(26)
    expect(convertFromShekels(80, 'EUR', rates)).toBe(23)
  })

  it('adds nothing when the conversion is already whole', () => {
    expect(convertFromShekels(80, 'USD', rates)).toBe(25)
    expect(convertFromShekels(70, 'EUR', rates)).toBe(20)
    // 3 × 1.1 is 3.3000000000000003 in floating point.
    expect(convertFromShekels(1.1 * 3, 'USD', { USD: 1.1, EUR: 1 })).toBe(3)
  })

  it('keeps zero at zero', () => {
    expect(convertFromShekels(0, 'USD', rates)).toBe(0)
  })
})

describe('rateUsedFor', () => {
  it('names the rate of a converted currency, and none for shekels', () => {
    expect(rateUsedFor('USD', rates)).toBe(3.2)
    expect(rateUsedFor('ILS', rates)).toBeNull()
  })
})
