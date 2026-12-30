import { describe, expect, it } from 'vitest'

import { bookPrices } from '@/lib/shop/bookPrices'
import { priceOrder } from '@/lib/shop/orderPricing'

import type { PricingBook } from '@/lib/shop/orderPricing'
import type { ShippingRules } from '@/lib/shop/shipping'

const rates = { USD: 3.2, EUR: 3.5 }

const shippingRules: ShippingRules = {
  israel: { registeredMailPrice: 35, courierPrice: 70, freeRegisteredMailAbove: 500 },
  abroad: {
    isOpen: true,
    zones: [{ name: 'אירופה', countries: ['FR', 'BE'], bookCountPrices: [{ upToBooks: 3, price: 84 }, { upToBooks: 10, price: 210 }] }],
  },
}

const book = (overrides: Partial<PricingBook> = {}): PricingBook => ({
  id: 1,
  title: 'מסילת ישרים',
  prices: bookPrices({ price: 55 }, rates),
  shippingUnits: 1,
  inStock: true,
  ...overrides,
})

const israelDelivery = { currency: 'ILS', destinationCountry: 'IL', deliveryMethod: 'registeredMail', rates, shippingRules } as const
const franceInEuros = { ...israelDelivery, currency: 'EUR', destinationCountry: 'FR', deliveryMethod: 'airmail' } as const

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

  it('adds the chosen delivery to the subtotal', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book(), quantity: 2 }] })

    expect(result).toMatchObject({ ok: true, order: { subtotal: 110, shippingCost: 35, total: 145, shippingZone: 'ישראל' } })
  })

  it('rounds a float-arithmetic subtotal back to two decimal places', () => {
    const result = priceOrder({ ...israelDelivery, lines: [{ book: book({ prices: bookPrices({ price: 19.99 }, rates) }), quantity: 3 }] })

    expect(result).toMatchObject({ ok: true, order: { subtotal: 59.97 } })
  })

  it('sends an order of more than ₪500 in books by registered mail for free, and still charges for a courier', () => {
    const lines = [{ book: book(), quantity: 10 }]

    expect(priceOrder({ ...israelDelivery, lines })).toMatchObject({ ok: true, order: { subtotal: 550, shippingCost: 0, total: 550 } })
    expect(priceOrder({ ...israelDelivery, deliveryMethod: 'courier', lines })).toMatchObject({ ok: true, order: { shippingCost: 70, total: 620 } })
  })

  it('measures the ₪500 in shekels for a customer paying in another currency', () => {
    const inEurosToIsrael = { ...franceInEuros, destinationCountry: 'IL', deliveryMethod: 'registeredMail' } as const

    // Ten copies are €160 on the page and ₪550 in the catalogue; nine are ₪495.
    expect(priceOrder({ ...inEurosToIsrael, lines: [{ book: book(), quantity: 10 }] })).toMatchObject({ ok: true, order: { shippingCost: 0 } })
    expect(priceOrder({ ...inEurosToIsrael, lines: [{ book: book(), quantity: 9 }] })).toMatchObject({ ok: true, order: { shippingCost: 10 } })
  })

  it('makes self-pickup free', () => {
    const result = priceOrder({ ...israelDelivery, deliveryMethod: 'pickup', lines: [{ book: book(), quantity: 1 }] })

    expect(result).toMatchObject({ ok: true, order: { deliveryMethod: 'pickup', shippingCost: 0, total: 55 } })
  })

  it('refuses a delivery method the destination does not have', () => {
    const problem = { ok: false, problem: { kind: 'delivery-not-available' } }
    const lines = [{ book: book(), quantity: 1 }]

    expect(priceOrder({ ...franceInEuros, deliveryMethod: 'pickup', lines })).toEqual(problem)
    expect(priceOrder({ ...israelDelivery, deliveryMethod: 'airmail', lines })).toEqual(problem)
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
    const result = priceOrder({ ...franceInEuros, destinationCountry: 'IL', deliveryMethod: 'registeredMail', lines: [{ book: book(), quantity: 1 }] })

    expect(result).toMatchObject({ ok: true, order: { currency: 'EUR', subtotal: 16, shippingCost: 10, total: 26, shippingZone: 'ישראל' } })
  })

  it('records no exchange rate for an order in shekels', () => {
    expect(priceOrder({ ...israelDelivery, lines: [{ book: book(), quantity: 1 }] })).toMatchObject({ ok: true, order: { exchangeRate: null } })
  })

  it('prices a set sent abroad as the volumes it stands for', () => {
    const result = priceOrder({ ...franceInEuros, lines: [{ book: book({ shippingUnits: 7 }), quantity: 1 }] })

    expect(result).toMatchObject({ ok: true, order: { shippingCost: 60 } })
  })

  it('refuses every order abroad while those are closed', () => {
    const closed = { ...shippingRules, abroad: { ...shippingRules.abroad, isOpen: false } }
    const result = priceOrder({ ...franceInEuros, shippingRules: closed, lines: [{ book: book(), quantity: 1 }] })

    expect(result).toEqual({ ok: false, problem: { kind: 'destination-not-served' } })
  })

  it('refuses a country no zone lists', () => {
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
