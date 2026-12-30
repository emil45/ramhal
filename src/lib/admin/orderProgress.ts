import type { OrderSummary } from './orderSummary.ts'

export type OrderProgressStep = { label: string; state: 'done' | 'next' | 'later' }

/** An order's way to the customer as a short line of steps, or `null` when it was not paid and is going nowhere. */
export function orderProgress({ paymentStatus, fulfilmentStatus, delivery }: Pick<OrderSummary, 'paymentStatus' | 'fulfilmentStatus' | 'delivery'>): OrderProgressStep[] | null {
  if (paymentStatus === 'failed' || paymentStatus === 'cancelled') return null

  const isPaid = paymentStatus === 'paid'
  const isHandedOver = fulfilmentStatus === 'posted' || fulfilmentStatus === 'collected'
  const steps = [
    { label: 'הוזמנה', isDone: true },
    { label: 'שולמה', isDone: isPaid },
    { label: 'נארזה', isDone: isPaid && (isHandedOver || fulfilmentStatus === 'packed') },
    { label: delivery.kind === 'pickup' ? 'נאספה' : 'נשלחה', isDone: isPaid && isHandedOver },
  ]
  const next = steps.findIndex((step) => !step.isDone)
  return steps.map(({ label, isDone }, index) => ({ label, state: isDone ? 'done' : index === next ? 'next' : 'later' }))
}
