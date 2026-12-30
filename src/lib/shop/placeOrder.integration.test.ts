import config from '@payload-config'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { SKIP_STOREFRONT_REVALIDATION } from '@/collections/hooks/revalidateStorefront'
import { placeOrder } from '@/lib/shop/placeOrder'
import { cleanUpTestRun, checkoutFormFor, createTestBook, findOrdersOf, startTestRun } from '@/test/checkoutFixtures'

import type { Book } from '@/payload-types'

// Real database, real Local API — see src/test/checkoutFixtures.ts. Israel
// shipping is ₪30 for a parcel this light, as the shipping_rates migration sets it.
const ISRAEL_SHIPPING = 30
const BOOK_PRICE = 55

const run = startTestRun()
const books: Book[] = []
let book: Book

beforeAll(async () => {
  book = await createTestBook(run, { price: BOOK_PRICE })
  books.push(book)
})

afterAll(async () => {
  await cleanUpTestRun(run, books)
})

const cartOf = (quantity: number) => [{ bookId: book.id, colorId: null, quantity }]

describe('placeOrder', () => {
  it('rejects a client total that does not match the database, and creates no order', async () => {
    const tamperedTotal = 0.01 // the client claims the two books cost one agora

    const result = await placeOrder({ cart: cartOf(2), form: checkoutFormFor(run, tamperedTotal), locale: 'he', siteUrl: 'https://www.ramhal.com' })

    expect(result).toEqual({ ok: false, problem: { kind: 'total-changed' } })
    expect(await findOrdersOf(run)).toEqual([])
  })

  it('builds the order from database prices and sends the customer to the payment page', async () => {
    const expectedTotal = BOOK_PRICE * 2 + ISRAEL_SHIPPING

    const result = await placeOrder({ cart: cartOf(2), form: checkoutFormFor(run, expectedTotal), locale: 'he', siteUrl: 'https://www.ramhal.com' })

    expect(result).toMatchObject({ ok: true, redirectUrl: expect.stringContaining('/mock-payment/') })
    const [order] = await findOrdersOf(run)
    expect(order).toMatchObject({
      paymentStatus: 'pending',
      fulfilmentStatus: null,
      currency: 'ILS',
      subtotal: BOOK_PRICE * 2,
      shippingCost: ISRAEL_SHIPPING,
      total: expectedTotal,
      shippingZone: 'ישראל',
      destinationCountry: 'IL',
      isPickup: false,
      locale: 'he',
      provider: 'mock',
    })
    expect(order.orderNumber).toBe(order.id)
    expect(order.providerRef).toBeTruthy()
    expect(order.lines).toMatchObject([
      { title: book.title, unitPrice: BOOK_PRICE, currency: 'ILS', quantity: 2, shippingUnits: 1 },
    ])
  })

  it('keeps what was sold and what was paid after the book is repriced and then deleted', async () => {
    const payload = await getPayload({ config })
    const soldBook = await createTestBook(run, { title: `ספר שיימחק ${run.id}` })
    const email = `snapshot-${run.email}`
    const form = checkoutFormFor(run, BOOK_PRICE + ISRAEL_SHIPPING, { email })

    await placeOrder({ cart: [{ bookId: soldBook.id, colorId: null, quantity: 1 }], form, locale: 'he', siteUrl: 'https://www.ramhal.com' })
    await payload.update({
      collection: 'books',
      id: soldBook.id,
      data: { price: 99 },
      context: SKIP_STOREFRONT_REVALIDATION,
    })
    await payload.delete({ collection: 'books', id: soldBook.id, context: SKIP_STOREFRONT_REVALIDATION })

    const order = (await payload.find({ collection: 'orders', where: { 'customer.email': { equals: email } }, depth: 0 })).docs[0]
    expect(order.total).toBe(BOOK_PRICE + ISRAEL_SHIPPING)
    expect(order.lines).toMatchObject([{ title: soldBook.title, unitPrice: BOOK_PRICE, book: null }])

    await payload.delete({ collection: 'mockPaymentSessions', where: { providerRef: { equals: order.providerRef ?? '' } } })
    await payload.delete({ collection: 'orders', id: order.id })
  })

  it('fails naming the book when it is out of stock', async () => {
    const soldOut = await createTestBook(run, { title: `ספר שאזל ${run.id}`, inStock: false })
    books.push(soldOut)

    const result = await placeOrder({
      cart: [{ bookId: soldOut.id, colorId: null, quantity: 1 }],
      form: checkoutFormFor(run, BOOK_PRICE + ISRAEL_SHIPPING),
      locale: 'he', siteUrl: 'https://www.ramhal.com',
    })

    expect(result).toEqual({ ok: false, problem: { kind: 'book-out-of-stock', bookTitle: soldOut.title } })
  })

  it('fails naming the book when it has no price', async () => {
    const unpriced = await createTestBook(run, { title: `ספר בלי מחיר ${run.id}`, price: null })
    books.push(unpriced)

    const result = await placeOrder({
      cart: [{ bookId: unpriced.id, colorId: null, quantity: 1 }],
      form: checkoutFormFor(run, ISRAEL_SHIPPING),
      locale: 'he', siteUrl: 'https://www.ramhal.com',
    })

    expect(result).toEqual({ ok: false, problem: { kind: 'book-not-purchasable', bookTitle: unpriced.title } })
  })

  it('refuses the total shown before the exchange rate changed, and keeps placed orders as they were', async () => {
    const payload = await getPayload({ config })
    const { usd, eur } = await payload.findGlobal({ slug: 'exchangeRates' })
    const setDollarRate = (rate: number) =>
      payload.updateGlobal({ slug: 'exchangeRates', data: { usd: rate, eur }, context: SKIP_STOREFRONT_REVALIDATION })
    const email = `rate-${run.email}`
    const placeInDollars = (expectedTotal: number) =>
      placeOrder({
        cart: cartOf(1),
        form: checkoutFormFor(run, expectedTotal, { email, isPickup: true }),
        locale: 'en',
        siteUrl: 'https://www.ramhal.com',
      })

    try {
      await setDollarRate(2.75) // ₪55 is exactly $20
      expect(await placeInDollars(20)).toMatchObject({ ok: true })

      await setDollarRate(2.5) // ₪55 is now $22
      expect(await placeInDollars(20)).toEqual({ ok: false, problem: { kind: 'total-changed' } })
    } finally {
      await setDollarRate(usd)
    }

    const placed = await payload.find({ collection: 'orders', where: { 'customer.email': { equals: email } }, depth: 0 })
    expect(placed.docs).toMatchObject([{ currency: 'USD', subtotal: 20, shippingCost: 0, total: 20, exchangeRate: 2.75 }])
    const [order] = placed.docs
    const [session] = (await payload.find({ collection: 'mockPaymentSessions', where: { providerRef: { equals: order.providerRef ?? '' } } })).docs
    expect(session).toMatchObject({ currency: 'USD', total: 20 })

    await payload.delete({ collection: 'mockPaymentSessions', where: { providerRef: { equals: order.providerRef ?? '' } } })
    await payload.delete({ collection: 'orders', id: order.id })
  })

  it('sells a book under the title and colour the customer chose', async () => {
    const coloured = await createTestBook(run, {
      title: `ספר בצבעים ${run.id}`,
      colors: [
        { name: 'חום', swatch: '#5a2d1b' },
        { name: 'לבן', swatch: '#f4f1ea' },
      ],
    })
    books.push(coloured)
    const [, white] = coloured.colors ?? []
    const email = `colour-${run.email}`

    const result = await placeOrder({
      cart: [{ bookId: coloured.id, colorId: white.id ?? null, quantity: 1 }],
      form: checkoutFormFor(run, BOOK_PRICE + ISRAEL_SHIPPING, { email }),
      locale: 'he', siteUrl: 'https://www.ramhal.com',
    })

    expect(result).toMatchObject({ ok: true })
    const payload = await getPayload({ config })
    const order = (await payload.find({ collection: 'orders', where: { 'customer.email': { equals: email } }, depth: 0 })).docs[0]
    expect(order.lines).toMatchObject([{ title: `${coloured.title} — לבן`, unitPrice: BOOK_PRICE }])
  })

  it('fails naming the book when its colour is no longer offered', async () => {
    const coloured = await createTestBook(run, { title: `ספר בלי הצבע ${run.id}`, colors: [{ name: 'חום', swatch: '#5a2d1b' }] })
    books.push(coloured)

    const result = await placeOrder({
      cart: [{ bookId: coloured.id, colorId: 'removed-colour', quantity: 1 }],
      form: checkoutFormFor(run, BOOK_PRICE + ISRAEL_SHIPPING),
      locale: 'he', siteUrl: 'https://www.ramhal.com',
    })

    expect(result).toEqual({ ok: false, problem: { kind: 'book-color-unavailable', bookTitle: coloured.title } })
  })
})
