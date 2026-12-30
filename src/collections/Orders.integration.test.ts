import config from '@payload-config'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { markOrderPaid, markOrderPaymentUnsuccessful } from '@/lib/payment/orderPayment'
import { placeOrder } from '@/lib/shop/placeOrder'
import { cleanUpTestRun, checkoutFormFor, countPaymentEventsFor, createTestBook, findOrdersOf, startTestRun } from '@/test/checkoutFixtures'

import type { Book, Order, User } from '@/payload-types'

// Real database, real Local API — see src/test/checkoutFixtures.ts. Israel
// shipping is seeded at ₪30 for fewer than 10 units.
const ISRAEL_SHIPPING = 30
const BOOK_PRICE = 55

const run = startTestRun()
const books: Book[] = []
const users: User[] = []
let admin: User
let editor: User

async function placeTestOrder(): Promise<Order> {
  const before = new Set((await findOrdersOf(run)).map((order) => order.id))
  await placeOrder({
    cart: [{ bookId: books[0].id, colorId: null, quantity: 1 }],
    form: checkoutFormFor(run, BOOK_PRICE + ISRAEL_SHIPPING),
    locale: 'he', siteUrl: 'https://www.ramhal.com',
  })
  const placed = (await findOrdersOf(run)).find((order) => !before.has(order.id))
  if (!placed) throw new Error('placeOrder created no order')
  return placed
}

async function deleteAs(user: User, orderId: number): Promise<void> {
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'orders', id: orderId, user, overrideAccess: false })
}

async function orderExists(orderId: number): Promise<boolean> {
  const payload = await getPayload({ config })
  const result = await payload.count({ collection: 'orders', where: { id: { equals: orderId } } })
  return result.totalDocs === 1
}

beforeAll(async () => {
  const payload = await getPayload({ config })
  books.push(await createTestBook(run, { prices: [{ currency: 'ILS', amount: BOOK_PRICE }] }))
  admin = await payload.create({ collection: 'users', data: { email: `admin-${run.id}@example.invalid`, role: 'admin' } })
  editor = await payload.create({ collection: 'users', data: { email: `editor-${run.id}@example.invalid`, role: 'editor' } })
  users.push(admin, editor)
})

afterAll(async () => {
  const payload = await getPayload({ config })
  await cleanUpTestRun(run, books)
  for (const user of users) await payload.delete({ collection: 'users', id: user.id })
})

describe('deleting an order', () => {
  it('lets an admin remove a checkout that was never paid, with the payment events that point at it', async () => {
    const order = await placeTestOrder()
    await markOrderPaymentUnsuccessful(order.id, `failed-${run.id}`, 'failed')
    expect(await countPaymentEventsFor(order.id)).toBe(1)

    await deleteAs(admin, order.id)

    expect(await orderExists(order.id)).toBe(false)
    expect(await countPaymentEventsFor(order.id)).toBe(0)
  })

  it('keeps a paid order, even for an admin', async () => {
    const order = await placeTestOrder()
    await markOrderPaid(order.id, `paid-${run.id}`)

    await expect(deleteAs(admin, order.id)).rejects.toThrow()

    expect(await orderExists(order.id)).toBe(true)
    expect(await countPaymentEventsFor(order.id)).toBe(1)
  })

  it('is not offered to an editor', async () => {
    const order = await placeTestOrder()

    await expect(deleteAs(editor, order.id)).rejects.toThrow()

    expect(await orderExists(order.id)).toBe(true)
  })
})
