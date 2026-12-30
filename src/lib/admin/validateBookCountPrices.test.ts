import { describe, expect, it } from 'vitest'

import { validateBookCountPrices } from '@/lib/admin/validateBookCountPrices'

describe('validateBookCountPrices', () => {
  it('accepts a list in which every number of books appears once', () => {
    expect(validateBookCountPrices([{ upToBooks: 3, price: 60 }, { upToBooks: 5, price: 85 }])).toBe(true)
  })

  it('refuses an empty list, which would leave parcels unpriced', () => {
    expect(validateBookCountPrices([])).toEqual(expect.any(String))
    expect(validateBookCountPrices(null)).toEqual(expect.any(String))
  })

  it('names a number of books that has two prices', () => {
    expect(validateBookCountPrices([{ upToBooks: 3, price: 60 }, { upToBooks: 3, price: 85 }])).toContain('3')
  })
})
