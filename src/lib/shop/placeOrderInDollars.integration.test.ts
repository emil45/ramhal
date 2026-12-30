import config from '@payload-config'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { SKIP_STOREFRONT_REVALIDATION } from '@/collections/hooks/revalidateStorefront'
import { placeOrder } from '@/lib/shop/placeOrder'
import { cleanUpTestRun, checkoutFormFor, createTestBook, startTestRun } from '@/test/checkoutFixtures'

import type { Book } from '@/payload-types'

// Which languages are open is a business decision that changes; how a foreign
// order is priced has to hold whenever they are.
vi.mock('@/lib/shop/onlineOrdering', () => ({ isOnlineOrderingOpen: () => true }))

const run = startTestRun()
let book: Book

beforeAll(async () => {
  book = await createTestBook(run, { price: 55 })
})

afterAll(async () => {
  await cleanUpTestRun(run, [book])
})

describe('placeOrder in dollars', () => {
  it('refuses the total shown before the exchange rate changed, and keeps placed orders as they were', async () => {
    const payload = await getPayload({ config })
    const { usd, eur } = await payload.findGlobal({ slug: 'exchangeRates' })
    const setDollarRate = (rate: number) =>
      payload.updateGlobal({ slug: 'exchangeRates', data: { usd: rate, eur }, context: SKIP_STOREFRONT_REVALIDATION })
    const email = `rate-${run.email}`
    const placeInDollars = (expectedTotal: number) =>
      placeOrder({
        cart: [{ bookId: book.id, colorId: null, quantity: 1 }],
        form: checkoutFormFor(run, expectedTotal, { email, deliveryMethod: 'pickup' }),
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
})
