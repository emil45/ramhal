import { describe, expect, it } from 'vitest'

import { bookCountPriceRowLabel, shippingZoneRowLabel } from '@/lib/admin/shippingRowLabel'
import { formatPrice } from '@/lib/shop/price'

describe('what a closed shipping zone says', () => {
  it('names the zone, and reads as new until it has a name', () => {
    expect(shippingZoneRowLabel({ name: 'אירופה' })).toBe('אירופה')
    expect(shippingZoneRowLabel({})).toBe('אזור חדש')
  })
})

describe('what a closed price says', () => {
  it('gives the number of books and the price', () => {
    expect(bookCountPriceRowLabel({ upToBooks: 3, price: 85 })).toBe(`עד 3 ספרים · ${formatPrice(85, 'ILS', 'he')}`)
    expect(bookCountPriceRowLabel({ upToBooks: 1 })).toBe('עד ספר אחד')
  })

  it('reads as a new price until it has a number of books', () => {
    expect(bookCountPriceRowLabel({ price: 60 })).toBe('מחיר חדש')
  })
})
