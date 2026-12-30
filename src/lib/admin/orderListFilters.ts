import { adminListFilterHref } from './adminListFilters.ts'
import { ORDERS_LIST_PATH, ORDERS_TO_SEND, ORDERS_TO_SEND_HREF } from './ordersToSend.ts'

import type { Payload, Where } from 'payload'

type OrderListFilter = {
  label: string
  href: string
  /** The orders behind the link, for the views whose number is worth knowing before opening them. */
  counted?: Where
}

/** The order list's one-click views, as links into Payload's own list filtering. */
export const ORDER_LIST_FILTERS: OrderListFilter[] = [
  { label: 'כל ההזמנות', href: ORDERS_LIST_PATH },
  { label: 'לשליחה', href: ORDERS_TO_SEND_HREF, counted: ORDERS_TO_SEND },
  {
    label: 'ממתינות לתשלום',
    href: adminListFilterHref(ORDERS_LIST_PATH, [['paymentStatus', 'equals', 'pending']]),
    counted: { paymentStatus: { equals: 'pending' } },
  },
  { label: 'נשלחו ונאספו', href: adminListFilterHref(ORDERS_LIST_PATH, [['fulfilmentStatus', 'in', 'posted,collected']]) },
]

export async function countOrderListFilters(payload: Payload): Promise<{ label: string; href: string; count?: number }[]> {
  return Promise.all(
    ORDER_LIST_FILTERS.map(async ({ label, href, counted }) => {
      if (!counted) return { label, href }
      const { totalDocs } = await payload.count({ collection: 'orders', where: counted })
      return { label, href, count: totalDocs }
    }),
  )
}
