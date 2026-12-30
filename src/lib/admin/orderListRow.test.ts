import { describe, expect, it } from 'vitest'

import { describeDestination, describeOrderContents, describeOrderStage, orderStage } from '@/lib/admin/orderListRow'

const ORDER = {
  paymentStatus: 'paid',
  fulfilmentStatus: 'packed',
  customer: { name: 'חיים', email: 'reader@example.com', phone: '+972500000000', address: { line1: 'הרב קוק 1', city: 'צפת' } },
  lines: [
    { title: 'מסילת ישרים', unitPrice: 45, currency: 'ILS', quantity: 2, shippingUnits: 2 },
    { title: 'דרך ה׳', unitPrice: 60, currency: 'ILS', quantity: 1, shippingUnits: 1 },
  ],
  currency: 'ILS',
  destinationCountry: 'IL',
  isPickup: false,
}

describe('where an order stands, as the orders list shows it', () => {
  it('is its handling once it is paid', () => {
    expect(orderStage(ORDER)).toEqual({ kind: 'fulfilment', status: 'packed' })
  })

  it('reads a paid order nobody has touched yet as new', () => {
    expect(orderStage({ ...ORDER, fulfilmentStatus: null })).toEqual({ kind: 'fulfilment', status: 'new' })
  })

  it('is its payment until it is paid, whatever its handling says', () => {
    expect(orderStage({ ...ORDER, paymentStatus: 'pending', fulfilmentStatus: null })).toEqual({ kind: 'payment', status: 'pending' })
    expect(orderStage({ ...ORDER, paymentStatus: 'failed' })).toEqual({ kind: 'payment', status: 'failed' })
  })

  it('is unknown for a row with no payment status', () => {
    expect(orderStage({})).toBeNull()
    expect(describeOrderStage({})).toBe('')
  })

  it('is said in the words the order page uses', () => {
    expect(describeOrderStage(ORDER)).toBe('ארוזה')
    expect(describeOrderStage({ ...ORDER, paymentStatus: 'pending' })).toBe('ממתין לתשלום')
  })
})

describe('what an order holds, on one line', () => {
  it('counts the books, then names each title with its quantity when more than one', () => {
    expect(describeOrderContents(ORDER)).toBe('3 ספרים · מסילת ישרים (2), דרך ה׳')
  })

  it('says a single book in words', () => {
    expect(describeOrderContents({ ...ORDER, lines: [ORDER.lines[1]] })).toBe('ספר אחד · דרך ה׳')
  })

  it('is empty for an order with no lines', () => {
    expect(describeOrderContents({ ...ORDER, lines: [] })).toBe('')
  })
})

describe('where an order goes, on one line', () => {
  it('names the city and the country', () => {
    expect(describeDestination(ORDER)).toBe('צפת, ישראל')
  })

  it('says pickup for an order collected in person', () => {
    expect(describeDestination({ ...ORDER, deliveryMethod: 'courier' })).toBe('שליח עד הבית · צפת, ישראל')
    expect(describeDestination({ ...ORDER, isPickup: true })).toBe('איסוף עצמי')
  })

  it('leaves out a city the customer did not give', () => {
    expect(describeDestination({ ...ORDER, destinationCountry: 'FR', customer: { ...ORDER.customer, address: {} } })).toBe('צרפת')
  })
})
