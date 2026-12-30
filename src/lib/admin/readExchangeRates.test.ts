import { describe, expect, it } from 'vitest'

import { readExchangeRates } from '@/lib/admin/readExchangeRates'

describe('readExchangeRates', () => {
  it('reads both rates', () => {
    expect(readExchangeRates({ usd: 3.32, eur: 3.54 })).toEqual({ USD: 3.32, EUR: 3.54 })
  })

  it('has no answer while either rate is missing', () => {
    expect(readExchangeRates({ usd: 3.32 })).toBeNull()
    expect(readExchangeRates(null)).toBeNull()
  })
})
