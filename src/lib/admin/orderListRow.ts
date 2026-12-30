import { describeBookCount, summariseOrder } from './orderSummary.ts'

import { FULFILMENT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../shop/orderStatus.ts'

import type { FulfilmentStatus, PaymentStatus } from '../shop/orderStatus.ts'

/**
 * Where an order stands, as one state: until it is paid that is its payment
 * (nothing to pack yet), and from then on its handling. The person shipping
 * reads one badge per row instead of matching two columns in his head.
 */
export type OrderStage =
  | { kind: 'payment'; status: Exclude<PaymentStatus, 'paid'> }
  | { kind: 'fulfilment'; status: FulfilmentStatus }

export function orderStage(values: unknown): OrderStage | null {
  const { paymentStatus, fulfilmentStatus } = summariseOrder(values)
  if (paymentStatus === null) return null
  if (paymentStatus === 'paid') return { kind: 'fulfilment', status: fulfilmentStatus ?? 'new' }
  return { kind: 'payment', status: paymentStatus }
}

export function orderStageLabel(stage: OrderStage): string {
  return stage.kind === 'payment' ? PAYMENT_STATUS_LABELS[stage.status] : FULFILMENT_STATUS_LABELS[stage.status]
}

/** Where an order stands, in words: "ממתין לתשלום", "ארוזה", ... */
export function describeOrderStage(values: unknown): string {
  const stage = orderStage(values)
  return stage ? orderStageLabel(stage) : ''
}

/** What goes in the parcel, on one line: "3 ספרים · מסילת ישרים (2), דרך ה׳". Brackets, not "×2", because a sign beside a number flips sides in a right-to-left line. */
export function describeOrderContents(values: unknown): string {
  const { items, bookCount } = summariseOrder(values)
  if (items.length === 0) return ''
  const titles = items.map((item) => (item.quantity === 1 ? item.title : `${item.title} (${item.quantity})`))
  return `${describeBookCount(bookCount)} · ${titles.join(', ')}`
}

/** Where the parcel goes, as short as a list row allows: how it is sent and the city and country, or pickup. */
export function describeDestination(values: unknown): string {
  const { delivery } = summariseOrder(values)
  if (delivery.kind === 'pickup') return 'איסוף עצמי'
  const place = [delivery.city, delivery.country].filter(Boolean).join(', ')
  return [delivery.method, place].filter(Boolean).join(' · ')
}
