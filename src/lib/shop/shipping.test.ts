import { describe, expect, it } from 'vitest'

import { deliveryOptions, pickDeliveryOption, servedCountries } from '@/lib/shop/shipping'

import type { ShippingRules } from '@/lib/shop/shipping'

const rates = { USD: 3.2, EUR: 3.5 }

const rules: ShippingRules = {
  israel: { registeredMailPrice: 35, courierPrice: 70, freeRegisteredMailAbove: 500 },
  abroad: {
    isOpen: true,
    zones: [
      {
        name: 'אירופה',
        countries: ['FR', 'BE'],
        // Out of order on purpose: an editor may add a smaller step last.
        bookCountPrices: [
          { upToBooks: 3, price: 126 },
          { upToBooks: 1, price: 84 },
        ],
      },
      { name: 'ארצות הברית', countries: ['US'], bookCountPrices: [{ upToBooks: 3, price: 160 }] },
    ],
  },
}
const abroadClosed: ShippingRules = { ...rules, abroad: { ...rules.abroad, isOpen: false } }

const toIsrael = (subtotalInShekels: number, bookCount = 1) =>
  deliveryOptions(rules, { countryCode: 'IL', bookCount, subtotalInShekels }, 'ILS', rates).map(({ method, amount }) => [method, amount])

const toFrance = (bookCount: number) =>
  deliveryOptions(rules, { countryCode: 'FR', bookCount, subtotalInShekels: 80 * bookCount }, 'ILS', rates)[0].amount

describe('delivery in Israel', () => {
  it('offers registered mail, a courier and pickup, at the same price for any number of books', () => {
    const expected = [['registeredMail', 35], ['courier', 70], ['pickup', 0]]

    expect(toIsrael(80, 1)).toEqual(expected)
    expect(toIsrael(240, 30)).toEqual(expected)
  })

  it('makes registered mail free above the threshold, not at it, and never the courier', () => {
    expect(toIsrael(500)).toContainEqual(['registeredMail', 35])
    expect(toIsrael(500.5)).toContainEqual(['registeredMail', 0])
    expect(toIsrael(5000)).toContainEqual(['courier', 70])
  })

  it('has no free registered mail when no threshold is set', () => {
    const noThreshold = { ...rules, israel: { ...rules.israel, freeRegisteredMailAbove: null } }

    expect(deliveryOptions(noThreshold, { countryCode: 'IL', bookCount: 1, subtotalInShekels: 5000 }, 'ILS', rates)[0].amount).toBe(35)
  })
})

describe('delivery abroad', () => {
  it('charges the smallest step that covers the books', () => {
    expect(toFrance(1)).toBe(84)
    expect(toFrance(2)).toBe(126)
    expect(toFrance(3)).toBe(126)
  })

  it('sends more books than the largest step as several parcels', () => {
    expect(toFrance(4)).toBe(126 + 84)
    expect(toFrance(6)).toBe(126 * 2)
  })

  it('is never free, however much is bought', () => {
    expect(toFrance(100)).toBeGreaterThan(0)
  })

  it('is quoted in the currency the customer pays in', () => {
    const shipment = { countryCode: 'US', bookCount: 1, subtotalInShekels: 80 }

    expect(deliveryOptions(rules, shipment, 'USD', rates)).toEqual([{ method: 'airmail', zoneName: 'ארצות הברית', amount: 50 }])
    expect(deliveryOptions(rules, shipment, 'ILS', rates)[0].amount).toBe(160)
  })

  it('is not offered while orders abroad are closed, or to a country no zone lists', () => {
    const shipment = { bookCount: 1, subtotalInShekels: 80 }

    expect(deliveryOptions(abroadClosed, { ...shipment, countryCode: 'FR' }, 'ILS', rates)).toEqual([])
    expect(deliveryOptions(rules, { ...shipment, countryCode: 'BR' }, 'ILS', rates)).toEqual([])
  })

  it('refuses a zone with no prices rather than shipping for nothing', () => {
    const unpriced = { ...rules, abroad: { isOpen: true, zones: [{ name: 'אירופה', countries: ['FR'], bookCountPrices: [] }] } }

    expect(() => deliveryOptions(unpriced, { countryCode: 'FR', bookCount: 1, subtotalInShekels: 80 }, 'ILS', rates)).toThrow(/אירופה/)
  })
})

describe('servedCountries', () => {
  it('is Israel alone until orders abroad are open', () => {
    expect(servedCountries(abroadClosed)).toEqual(['IL'])
    expect(servedCountries(rules)).toEqual(['IL', 'FR', 'BE', 'US'])
  })
})

describe('pickDeliveryOption', () => {
  const options = deliveryOptions(rules, { countryCode: 'IL', bookCount: 1, subtotalInShekels: 80 }, 'ILS', rates)

  it('keeps the method asked for, and opens on registered mail otherwise', () => {
    expect(pickDeliveryOption(options, 'courier')?.method).toBe('courier')
    expect(pickDeliveryOption(options, null)?.method).toBe('registeredMail')
    expect(pickDeliveryOption(options, 'airmail')?.method).toBe('registeredMail')
  })
})
