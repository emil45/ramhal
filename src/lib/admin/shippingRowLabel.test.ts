import { describe, expect, it } from 'vitest'

import { shippingTierRowLabel, shippingZoneRowLabel } from '@/lib/admin/shippingRowLabel'
import { formatPrice } from '@/lib/shop/price'

describe('what a closed shipping zone says', () => {
  it('names the zone and what is special about it', () => {
    expect(shippingZoneRowLabel({ name: 'ישראל', freeAboveUnits: 10, allowPickup: true, isDefault: false })).toBe('ישראל · חינם מ־10 יחידות · איסוף עצמי')
    expect(shippingZoneRowLabel({ name: 'שאר העולם', freeAboveUnits: null, isDefault: true })).toBe('שאר העולם · ברירת מחדל')
  })

  it('reads as a new zone until it has a name', () => {
    expect(shippingZoneRowLabel({})).toBe('אזור חדש')
  })
})

describe('what a closed price step says', () => {
  const amounts = [
    { currency: 'ILS', amount: 30 },
    { currency: 'EUR', amount: null },
  ]

  it('gives the first unit it applies to and the prices already filled in', () => {
    expect(shippingTierRowLabel({ minUnits: 3, amounts })).toBe(`מ־3 יחידות · ${formatPrice(30, 'ILS', 'he')}`)
  })

  it('says a step that starts at zero in words', () => {
    expect(shippingTierRowLabel({ minUnits: 0, amounts: [] })).toBe('מהיחידה הראשונה')
  })

  it('reads as a new step until it has a starting unit', () => {
    expect(shippingTierRowLabel({ amounts })).toBe('מדרגה חדשה')
  })
})
