import type { FulfilmentStatus } from '../shop/orderStatus.ts'

/** What the button that moves an order to each state says. */
export const ORDER_STEP_LABELS: Record<FulfilmentStatus, string> = {
  new: 'החזר לחדשה',
  packed: 'סמן כארוזה',
  posted: 'סמן כנשלחה',
  collected: 'סמן כנאספה',
}

/** What the editor reads once the order has moved. */
export const ORDER_MOVED_MESSAGES: Record<FulfilmentStatus, string> = {
  new: 'חזרה להיות חדשה',
  packed: 'סומנה כארוזה',
  posted: 'סומנה כנשלחה',
  collected: 'סומנה כנאספה',
}
