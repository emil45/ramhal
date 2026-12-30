import { describe, expect, it } from 'vitest'

import { nextFulfilmentSteps, summariseOrder } from '@/lib/admin/orderSummary'

const PAID_ORDER = {
  id: 1515,
  orderNumber: 1515,
  createdAt: '2026-12-13T17:46:00.000Z',
  paymentStatus: 'paid',
  fulfilmentStatus: 'new',
  customer: {
    name: ' עמנואל איכילוב ',
    email: 'reader@example.com',
    phone: '+972500000000',
    address: { line1: 'יעקב בן סירא 6', line2: 'דירה 16', city: 'ירושלים', postalCode: '9310000' },
  },
  lines: [
    { title: 'מסילת ישרים', unitPrice: 45, currency: 'ILS', quantity: 2, shippingUnits: 2 },
    { title: 'דרך ה׳', unitPrice: 0.1, currency: 'ILS', quantity: 3, shippingUnits: 3 },
  ],
  currency: 'ILS',
  subtotal: 90.3,
  shippingCost: 30,
  total: 120.3,
  destinationCountry: 'IL',
  isPickup: false,
  locale: 'fr',
  paidAt: '2026-12-13T17:47:00.000Z',
}

describe('the order summary at the top of an order', () => {
  it('says who to send it to and where, address lines in reading order and the country by name', () => {
    const summary = summariseOrder(PAID_ORDER)
    expect(summary.recipient).toEqual({
      name: 'עמנואל איכילוב',
      phone: '+972500000000',
      whatsAppHref: 'https://wa.me/972500000000',
      email: 'reader@example.com',
    })
    expect(summary.delivery).toEqual({
      kind: 'post',
      method: null,
      addressLines: ['יעקב בן סירא 6', 'דירה 16', '9310000 ירושלים'],
      city: 'ירושלים',
      country: 'ישראל',
    })
  })

  it('names the language the customer shopped in', () => {
    expect(summariseOrder(PAID_ORDER).language).toBe('Français')
  })

  it('skips address lines the customer left empty', () => {
    const summary = summariseOrder({ ...PAID_ORDER, customer: { ...PAID_ORDER.customer, address: { line1: 'הרב קוק 1', line2: '', city: 'צפת' } } })
    expect(summary.delivery).toEqual({ kind: 'post', method: null, addressLines: ['הרב קוק 1', 'צפת'], city: 'צפת', country: 'ישראל' })
  })

  it('says how the parcel is sent', () => {
    expect(summariseOrder({ ...PAID_ORDER, deliveryMethod: 'courier' }).delivery).toMatchObject({ kind: 'post', method: 'שליח עד הבית' })
  })

  it('shows a pickup order as a pickup, with no address', () => {
    expect(summariseOrder({ ...PAID_ORDER, isPickup: true }).delivery).toEqual({ kind: 'pickup' })
  })

  it('lists each book with its quantity and line total, and counts the books in the parcel', () => {
    const summary = summariseOrder(PAID_ORDER)
    expect(summary.items.map(({ title, quantity }) => [title, quantity])).toEqual([
      ['מסילת ישרים', 2],
      ['דרך ה׳', 3],
    ])
    expect(summary.items[1].lineTotal).toContain('0.30')
    expect(summary.bookCount).toBe(5)
  })

  it('knows which book each line was, also once the form has loaded it, and not after the book was deleted', () => {
    const line = { title: 'מסילת ישרים', unitPrice: 55, quantity: 1 }
    const { items } = summariseOrder({ lines: [{ ...line, book: 7 }, { ...line, book: { id: 8 } }, { ...line, book: null }] })
    expect(items.map((item) => item.bookId)).toEqual([7, 8, null])
  })

  it('formats the amounts in the order currency and marks free shipping', () => {
    const summary = summariseOrder({ ...PAID_ORDER, shippingCost: 0, total: 90.3 })
    expect(summary.total).toContain('₪')
    expect(summary.total).toContain('90.30')
    expect(summary.shippingIsFree).toBe(true)
  })

  it('reads a paid order with no fulfilment status as new', () => {
    const summary = summariseOrder({ ...PAID_ORDER, fulfilmentStatus: null })
    expect(summary.fulfilmentStatus).toBe('new')
    expect(summary.nextSteps).toEqual(['packed', 'posted'])
  })

  it('lets a handled order be put back to new, but not a new or unpaid one', () => {
    expect(summariseOrder({ ...PAID_ORDER, fulfilmentStatus: 'posted' }).canReopen).toBe(true)
    expect(summariseOrder(PAID_ORDER).canReopen).toBe(false)
    expect(summariseOrder({ ...PAID_ORDER, paymentStatus: 'pending', fulfilmentStatus: null }).canReopen).toBe(false)
  })

  it('reads a half-loaded order as empty rather than failing', () => {
    const summary = summariseOrder({})
    expect(summary.orderNumber).toBeNull()
    expect(summary.items).toEqual([])
    expect(summary.paymentStatus).toBeNull()
    expect(summary.nextSteps).toEqual([])
  })
})

describe('the next fulfilment steps offered on an order', () => {
  it('offers nothing until the order is paid', () => {
    expect(nextFulfilmentSteps('pending', null, false)).toEqual([])
    expect(nextFulfilmentSteps('failed', 'new', false)).toEqual([])
  })

  it('offers packing or posting a new posted order, and only posting once packed', () => {
    expect(nextFulfilmentSteps('paid', 'new', false)).toEqual(['packed', 'posted'])
    expect(nextFulfilmentSteps('paid', 'packed', false)).toEqual(['posted'])
  })

  it('offers collection instead of posting for a pickup order', () => {
    expect(nextFulfilmentSteps('paid', 'new', true)).toEqual(['packed', 'collected'])
    expect(nextFulfilmentSteps('paid', 'packed', true)).toEqual(['collected'])
  })

  it('offers nothing once the parcel has left', () => {
    expect(nextFulfilmentSteps('paid', 'posted', false)).toEqual([])
    expect(nextFulfilmentSteps('paid', 'collected', true)).toEqual([])
  })
})
