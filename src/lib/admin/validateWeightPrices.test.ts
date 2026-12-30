import { describe, expect, it } from 'vitest'

import { validateWeightPrices } from '@/lib/admin/validateWeightPrices'

describe('validateWeightPrices', () => {
  it('accepts a list in which every weight appears once', () => {
    expect(validateWeightPrices([{ upToGrams: 500, price: 60 }, { upToGrams: 1000, price: 85 }])).toBe(true)
  })

  it('refuses an empty list, which would leave parcels unpriced', () => {
    expect(validateWeightPrices([])).toEqual(expect.any(String))
    expect(validateWeightPrices(null)).toEqual(expect.any(String))
  })

  it('names a weight that has two prices', () => {
    expect(validateWeightPrices([{ upToGrams: 500, price: 60 }, { upToGrams: 500, price: 85 }])).toContain('500')
  })
})
