import { describe, expect, it } from 'vitest'

import { newOrderEmail } from '@/lib/shop/newOrderEmail'

const ORDER = {
  id: 1042,
  paymentStatus: 'paid',
  customer: { name: 'חיים כהן', email: 'reader@example.com', phone: '0501234567', address: { line1: 'הרב קוק 1', city: 'צפת' } },
  lines: [{ title: 'מסילת ישרים', unitPrice: 65, currency: 'ILS', quantity: 2, shippingUnits: 2 }],
  currency: 'ILS',
  total: 130,
  destinationCountry: 'IL',
  deliveryMethod: 'courier',
  isPickup: false,
}
const ADDRESS = 'https://www.ramhal.com/admin/collections/orders/1042'

describe('the email about a new order', () => {
  it('says who ordered and for how much in its subject', () => {
    const { subject } = newOrderEmail(ORDER, ADDRESS)
    expect(subject).toContain('הזמנה חדשה על שם חיים כהן')
    expect(subject).toContain('130.00')
  })

  it('says what was ordered, how it is delivered and where to open it, in both forms', () => {
    const { text, html } = newOrderEmail(ORDER, ADDRESS)
    for (const form of [text, html]) {
      expect(form).toContain('1042')
      expect(form).toContain('מסילת ישרים')
      expect(form).toContain('שליח עד הבית, צפת')
      expect(form).toContain(ADDRESS)
    }
  })

  it('says a pickup is a pickup', () => {
    expect(newOrderEmail({ ...ORDER, isPickup: true }, ADDRESS).text).toContain('משלוח: איסוף עצמי')
  })

  it('leaves the phone and the street in the admin', () => {
    const { text, html } = newOrderEmail(ORDER, ADDRESS)
    expect(text + html).not.toMatch(/0501234567|הרב קוק|reader@example.com/)
  })

  it('shows a name typed as markup or over two lines as plain words', () => {
    const { subject, html } = newOrderEmail({ ...ORDER, customer: { name: '<b>חיים</b>\nכהן' } }, ADDRESS)
    expect(subject).not.toContain('\n')
    expect(html).toContain('&lt;b&gt;חיים&lt;/b&gt; כהן')
    expect(html).not.toContain('<b>')
  })
})
