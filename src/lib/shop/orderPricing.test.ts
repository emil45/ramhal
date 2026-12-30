import { describe, expect, it } from 'vitest'

import { bookPrices } from '@/lib/shop/bookPrices'
import { priceOrder } from '@/lib/shop/orderPricing'

import type { PricingBook } from '@/lib/shop/orderPricing'
import type { ShippingRules } from '@/lib/shop/shipping'

const rates = { USD: 3.2, EUR: 3.5 }

const shippingRules: ShippingRules = {
  defaultBookWeightGrams: 600,
  zones: [
    {
      name: 'ישראל',
      countries: ['IL'],
      weightPrices: [{ upToGrams: 2000, price: 30 }, { upToGrams: 5000, price: 40 }],
      freeAboveUnits: 10,
      allowPickup: true,
      isDefault: false,
    },
    {
      name: 'אירופה',
      countries: ['FR', 'BE'],
      weightPrices: [{ upToGrams: 2000, price: 84 }],
      freeAboveUnits: 10,
      allowPickup: false,
      isDefault: true,
    },
  ],
}

const book = (overrides: Partial<PricingBook> = {}): PricingBook => ({
  id: 1,
  title: 'מסילת ישרים',
  prices: bookPrices({ price: 55 }, rates),
  shippingUnits: 1,
  inStock: true,
  ...overrides,
})

const israelDelivery = { currency: 'ILS', destinationCountry: 'IL', isPickup: false, rates, shippingRules } as const
const franceInEuros = { ...israelDelivery, currency: 'EUR', destinationCountry: 'FR' } as const

describe('priceOrder', () => {
  it('snapshots each line at the current price, in the order currency', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book(), quantity: 2 }] })

    expect(result).toMatchObject({
      ok: true,
      order: {
        currency: 'ILS',
        lines: [{ bookId: 1, title: 'מסילת ישרים', unitPrice: 55, currency: 'ILS', quantity: 2, shippingUnits: 1 }],
      },
    })
  })

  it('adds the destination zone shipping to the subtotal', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book(), quantity: 2 }] })

    expect(result).toMatchObject({ ok: true, order: { subtotal: 110, shippingCost: 30, total: 140, shippingZone: 'ישראל' } })
  })

  it('rounds a float-arithmetic subtotal back to two decimal places', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book({ prices: bookPrices({ price: 19.99 }, rates) }), quantity: 3 }] })

    expect(result).toMatchObject({ ok: true, order: { subtotal: 59.97 } })
  })

  it('counts shipping units, not lines, against the free-shipping threshold', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book({ shippingUnits: 5 }), quantity: 2 }] })

    expect(result).toMatchObject({ ok: true, order: { shippingCost: 0, total: 110 } })
  })

  it('makes self-pickup free in a zone that allows it', () => {
    const result = priceOrder({ ...israelDelivery, isPickup: true, lines: [{ book: book(), quantity: 1 }] })

    expect(result).toMatchObject({ ok: true, order: { isPickup: true, shippingCost: 0, total: 55 } })
  })

  it('refuses self-pickup where the zone does not allow it', () => {
    const result = priceOrder({ ...franceInEuros, isPickup: true, lines: [{ book: book(), quantity: 1 }] })

    expect(result).toEqual({ ok: false, problem: { kind: 'pickup-not-available' } })
  })

  it('charges book and shipping in the customer currency, and records the rate both were worked out at', () => {
    const result = priceOrder({ ...franceInEuros, lines: [{ book: book(), quantity: 2 }] })

    // ₪55 is €15.71, so €16 a copy; ₪84 is exactly €24.
    expect(result).toMatchObject({
      ok: true,
      order: { currency: 'EUR', subtotal: 32, shippingCost: 24, total: 56, exchangeRate: 3.5, shippingZone: 'אירופה' },
    })
  })

  it('ships a French reader\'s order to Israel, charging the Israeli rate in euros', () => {
    const result = priceOrder({ ...franceInEuros, destinationCountry: 'IL', lines: [{ book: book(), quantity: 1 }] })

    expect(result).toMatchObject({ ok: true, order: { currency: 'EUR', subtotal: 16, shippingCost: 9, total: 25, shippingZone: 'ישראל' } })
  })

  it('records no exchange rate for an order in shekels', () => {
    expect(priceOrder({ ...israelDelivery, lines: [{ book: book(), quantity: 1 }] })).toMatchObject({ ok: true, order: { exchangeRate: null } })
  })

  it('prices shipping by what the books weigh, using the standard weight for one nobody weighed', () => {
    const heavy = priceOrder({ ...israelDelivery, lines: [{ book: book({ weightGrams: 2100 }), quantity: 1 }] })
    const unweighed = priceOrder({ ...israelDelivery, lines: [{ book: book(), quantity: 3 }] })

    expect(heavy).toMatchObject({ ok: true, order: { shippingCost: 40, shippingWeightGrams: 2100 } })
    expect(unweighed).toMatchObject({ ok: true, order: { shippingCost: 30, shippingWeightGrams: 1800 } })
  })

  it('refuses a country no zone lists, even where a default zone exists', () => {
    const result = priceOrder({ ...israelDelivery, destinationCountry: 'AR', lines: [{ book: book(), quantity: 1 }] })

    expect(result).toEqual({ ok: false, problem: { kind: 'destination-not-served' } })
  })

  it('names the book that no longer has a price', () => {
    const result = priceOrder({
      ...israelDelivery,
      lines: [{ book: book({ title: 'אדיר במרום', prices: [] }), quantity: 1 }],
    })

    expect(result).toEqual({ ok: false, problem: { kind: 'book-not-purchasable', bookTitle: 'אדיר במרום' } })
  })

  it('treats a real zero price as not purchasable, never free', () => {
    const result = priceOrder({
      ...israelDelivery,
      lines: [{ book: book({ prices: [{ amount: 0, currency: 'ILS' }] }), quantity: 1 }],
    })

    expect(result).toMatchObject({ ok: false, problem: { kind: 'book-not-purchasable' } })
  })

  it('names the book that is out of stock', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book({ inStock: false }), quantity: 1 }] })

    expect(result).toEqual({ ok: false, problem: { kind: 'book-out-of-stock', bookTitle: 'מסילת ישרים' } })
  })

  it('refuses an empty cart', () => {
    expect(priceOrder({ ...israelDelivery, lines: [] })).toEqual({ ok: false, problem: { kind: 'empty-cart' } })
  })
})
