import { CircleCheck } from 'lucide-react'
import Link from 'next/link'
import { Fragment } from 'react'

import { OrderStageBadge } from './OrderStageBadge.tsx'
import { OrderStepButtons } from './OrderStepButtons.tsx'
import { describeDaysAgo } from '../../lib/admin/adminDateTime.ts'
import { ORDERS_LIST_PATH, ORDERS_TO_SEND_HREF } from '../../lib/admin/ordersToSend.ts'
import { summariseOrder } from '../../lib/admin/orderSummary.ts'

import type { Order } from '@/payload-types'

/** An address on one line. Each part stands on its own, or the house number of a foreign street jumps to its other end. */
function IsolatedParts({ parts }: { parts: string[] }) {
  return parts.map((part, index) => (
    <Fragment key={part}>
      {index > 0 && ', '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}

function OrderToSend({ order, now }: { order: Order; now: Date }) {
  const { delivery, fulfilmentStatus, items, nextSteps, recipient } = summariseOrder(order)

  return (
    <li className="parcel">
      <Link className="parcel__order" href={`${ORDERS_LIST_PATH}/${order.id}`} prefetch={false}>
        <span className="parcel__header">
          <strong className="parcel__name">{recipient.name}</strong>
          <OrderStageBadge rowData={order} />
          <span className="parcel__age">
            הזמנה {order.id} · {describeDaysAgo(order.createdAt, now)}
          </span>
        </span>
        <span className="parcel__items">
          {items.map((item, index) => (
            <span key={`${index}-${item.title}`}>
              <b>{item.quantity}</b> {item.title}
            </span>
          ))}
        </span>
        <span className="parcel__address">
          {delivery.kind === 'pickup' ? 'איסוף עצמי' : <IsolatedParts parts={[...delivery.addressLines, delivery.country, ...(delivery.method ? [delivery.method] : [])]} />}
        </span>
      </Link>
      <OrderStepButtons orderId={order.id} status={fulfilmentStatus ?? 'new'} steps={nextSteps} />
    </li>
  )
}

/** The parcels waiting to leave, oldest first, each with what goes in it, where to, and the buttons that move it on. */
export function DashboardOrders({ orders, totalCount, now }: { orders: Order[]; totalCount: number; now: Date }) {
  return (
    <section className="admin-card dashboard__orders">
      <h2>
        הזמנות לשליחה
        {totalCount > 0 && <span className="dashboard__orders-count">{totalCount}</span>}
      </h2>
      {orders.length === 0 ? (
        <p className="dashboard__all-sent">
          <CircleCheck aria-hidden className="admin-icon" />
          הכול נשלח. הזמנה חדשה תופיע כאן אחרי התשלום.
        </p>
      ) : (
        <ul className="dashboard__parcels">
          {orders.map((order) => (
            <OrderToSend key={order.id} order={order} now={now} />
          ))}
        </ul>
      )}
      {totalCount > orders.length && (
        <Link className="dashboard__more" href={ORDERS_TO_SEND_HREF} prefetch={false}>
          לכל {totalCount} ההזמנות לשליחה
        </Link>
      )}
    </section>
  )
}
