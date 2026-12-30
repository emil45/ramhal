import { adminListFilterHref } from './adminListFilters.ts'
import { ORDERS_LIST_PATH, ORDERS_TO_SEND_HREF } from './ordersToSend.ts'

type ListFilter = { label: string; href: string }

/** The order list's one-click views, as links into Payload's own list filtering. */
export const ORDER_LIST_FILTERS: ListFilter[] = [
  { label: 'שולם, טרם נשלח', href: ORDERS_TO_SEND_HREF },
  { label: 'ממתין לתשלום', href: adminListFilterHref(ORDERS_LIST_PATH, [['paymentStatus', 'equals', 'pending']]) },
  { label: 'כל ההזמנות', href: ORDERS_LIST_PATH },
]
