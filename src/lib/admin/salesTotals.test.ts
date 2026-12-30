import { describe, expect, it } from 'vitest'

import { salesTotals } from '@/lib/admin/salesTotals'
import { formatPrice } from '@/lib/shop/price'

describe('salesTotals', () => {
  it('adds up each currency on its own', () => {
    const totals = salesTotals([
      { total: 85.1, currency: 'ILS' },
      { total: 35, currency: 'EUR' },
      { total: 100.2, currency: 'ILS' },
    ])
    expect(totals).toEqual([formatPrice(185.3, 'ILS', 'he'), formatPrice(35, 'EUR', 'he')])
  })

  it('is empty when nothing was sold', () => {
    expect(salesTotals([])).toEqual([])
  })
})
