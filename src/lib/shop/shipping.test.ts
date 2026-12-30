import { describe, expect, it } from 'vitest'

import { calculateShipping, findShippingZone, servedCountries } from '@/lib/shop/shipping'

import type { ShippingZone } from '@/lib/shop/shipping'

const rates = { USD: 3.2, EUR: 3.5 }

const zones: ShippingZone[] = [
  {
    name: 'ישראל',
    countries: ['IL'],
    weightPrices: [{ upToGrams: 20_000, price: 30 }],
    freeAboveUnits: 10,
    allowPickup: true,
    isDefault: false,
  },
  {
    name: 'אירופה',
    countries: ['FR', 'BE'],
    // Out of order on purpose: an editor may add a lighter step last.
    weightPrices: [
      { upToGrams: 2000, price: 126 },
      { upToGrams: 1000, price: 84 },
    ],
    freeAboveUnits: null,
    allowPickup: false,
    isDefault: false,
  },
  {
    name: 'שאר העולם',
    countries: ['US'],
    weightPrices: [{ upToGrams: 2000, price: 160 }],
    freeAboveUnits: 10,
    allowPickup: false,
    isDefault: true,
  },
]

const parcelOf = (weightGrams: number, units = 1) => ({ units, weightGrams })

describe('calculateShipping', () => {
  it('charges the lightest step that covers the parcel, at the boundary', () => {
    const toFrance = (weightGrams: number) =>
      calculateShipping(zones, { countryCode: 'FR', parcel: parcelOf(weightGrams), currency: 'ILS' }, rates).amount

    expect(toFrance(600)).toBe(84)
    expect(toFrance(1000)).toBe(84)
    expect(toFrance(1001)).toBe(126)
  })

  it('sends what is heavier than the heaviest step as several parcels', () => {
    const toFrance = (weightGrams: number) =>
      calculateShipping(zones, { countryCode: 'FR', parcel: parcelOf(weightGrams), currency: 'ILS' }, rates).amount

    expect(toFrance(2500)).toBe(126 + 84)
    expect(toFrance(4000)).toBe(126 * 2)
    expect(toFrance(4001)).toBe(126 * 2 + 84)
  })

  it('quotes the destination in the customer currency, whatever the destination', () => {
    const frenchReaderInIsrael = calculateShipping(zones, { countryCode: 'IL', parcel: parcelOf(600), currency: 'EUR' }, rates)
    const hebrewReaderInTheUnitedStates = calculateShipping(zones, { countryCode: 'US', parcel: parcelOf(600), currency: 'ILS' }, rates)
    const englishReaderInTheUnitedStates = calculateShipping(zones, { countryCode: 'US', parcel: parcelOf(600), currency: 'USD' }, rates)

    expect(frenchReaderInIsrael).toEqual({ zoneName: 'ישראל', currency: 'EUR', amount: 9, allowPickup: true })
    expect(hebrewReaderInTheUnitedStates).toMatchObject({ zoneName: 'שאר העולם', amount: 160 })
    expect(englishReaderInTheUnitedStates).toMatchObject({ zoneName: 'שאר העולם', amount: 50 })
  })

  it('is free from freeAboveUnits books up, and never where the zone sets no threshold', () => {
    const quote = (countryCode: string, units: number) =>
      calculateShipping(zones, { countryCode, parcel: parcelOf(600, units), currency: 'ILS' }, rates).amount

    expect(quote('IL', 9)).toBe(30)
    expect(quote('IL', 10)).toBe(0)
    expect(quote('FR', 50)).toBe(84)
  })

  it('refuses a zone with no prices rather than shipping for nothing', () => {
    const unpriced = [{ ...zones[0], weightPrices: [] }]
    expect(() => calculateShipping(unpriced, { countryCode: 'IL', parcel: parcelOf(600), currency: 'ILS' }, rates)).toThrow(/ישראל/)
  })
})

describe('servedCountries', () => {
  it('lists the countries of every zone', () => {
    expect(servedCountries(zones)).toEqual(['IL', 'FR', 'BE', 'US'])
  })
})

describe('findShippingZone', () => {
  it('finds the zone that lists the country', () => {
    expect(findShippingZone(zones, 'FR').name).toBe('אירופה')
  })

  it('falls back to the default zone for a country no zone lists', () => {
    expect(findShippingZone(zones, 'BR').name).toBe('שאר העולם')
  })

  it('refuses settings with no matching zone and no default', () => {
    expect(() => findShippingZone([{ ...zones[0], isDefault: false }], 'BR')).toThrow()
  })
})
