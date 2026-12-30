import { adminListFilterHref } from './adminListFilters.ts'
import { FULFILMENT_OUTSTANDING_STATUSES } from '../shop/orderStatus.ts'

import type { Payload, Where } from 'payload'

export const ORDERS_LIST_PATH = '/admin/collections/orders'

/** "Paid, not yet posted": the editor's daily job, every order he can act on and none he cannot. */
export const ORDERS_TO_SEND: Where = {
  and: [{ paymentStatus: { equals: 'paid' } }, { fulfilmentStatus: { in: [...FULFILMENT_OUTSTANDING_STATUSES] } }],
}

/** The orders list showing the same orders as ORDERS_TO_SEND. */
export const ORDERS_TO_SEND_HREF = adminListFilterHref(ORDERS_LIST_PATH, [
  ['paymentStatus', 'equals', 'paid'],
  ['fulfilmentStatus', 'in', FULFILMENT_OUTSTANDING_STATUSES.join(',')],
])

export async function countOrdersToSend(payload: Payload): Promise<number> {
  const { totalDocs } = await payload.count({ collection: 'orders', where: ORDERS_TO_SEND })
  return totalDocs
}
