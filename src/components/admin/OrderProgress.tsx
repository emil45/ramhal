import { Check } from 'lucide-react'

import { orderProgress } from '../../lib/admin/orderProgress.ts'

import type { OrderSummary } from '../../lib/admin/orderSummary.ts'

/** The order's way from the shop to the customer, with the step it is waiting for. */
export function OrderProgress({ order }: { order: OrderSummary }) {
  const steps = orderProgress(order)
  if (!steps) return null

  return (
    <ol className="order-progress">
      {steps.map(({ label, state }) => (
        <li key={label} className={`order-progress__step order-progress__step--${state}`} aria-current={state === 'next' ? 'step' : undefined}>
          <span className="order-progress__mark">{state === 'done' && <Check aria-label="בוצע" className="admin-icon" />}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}
