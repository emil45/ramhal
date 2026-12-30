import { describe, expect, it } from 'vitest'

import { shippingZoneRowLabel, weightPriceRowLabel } from '@/lib/admin/shippingRowLabel'
import { formatPrice } from '@/lib/shop/price'

describe('what a closed shipping zone says', () => {
  it('names the zone and what is special about it', () => {
    expect(shippingZoneRowLabel({ name: 'ישראל', freeAboveUnits: 10, allowPickup: true, isDefault: false })).toBe('ישראל · חינם מ־10 ספרים · איסוף עצמי')
    expect(shippingZoneRowLabel({ name: 'שאר העולם', freeAboveUnits: null, isDefault: true })).toBe('שאר העולם · ברירת מחדל')
  })

  it('reads as a new zone until it has a name', () => {
    expect(shippingZoneRowLabel({})).toBe('אזור חדש')
  })
})

describe('what a closed weight price says', () => {
  it('gives the weight and the price', () => {
    expect(weightPriceRowLabel({ upToGrams: 500, price: 60 })).toBe(`עד 500 גרם · ${formatPrice(60, 'ILS', 'he')}`)
  })

  it('gives the weight alone until there is a price', () => {
    expect(weightPriceRowLabel({ upToGrams: 500 })).toBe('עד 500 גרם')
  })

  it('reads as a new price until it has a weight', () => {
    expect(weightPriceRowLabel({ price: 60 })).toBe('מחיר חדש')
  })
})
