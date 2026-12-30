import Link from 'next/link'

import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { OrderStageBadge } from './OrderStageBadge.tsx'
import { formatAdminCompactDateTime } from '../../lib/admin/adminDateTime.ts'
import { getDashboardSummary } from '../../lib/admin/dashboardData.ts'
import { ORDERS_LIST_PATH } from '../../lib/admin/ordersToSend.ts'

import type { AdminViewServerProps } from 'payload'
import type { DashboardCount, DashboardNewsItem } from '../../lib/admin/dashboardData.ts'
import type { Order } from '@/payload-types'

function OrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link className="dashboard__row dashboard__order" href={`${ORDERS_LIST_PATH}/${order.id}`}>
        <span className="dashboard__order-number">{order.id}</span>
        <strong className="dashboard__order-name">{order.contactName}</strong>
        <OrderStageBadge rowData={order} />
        <span className="dashboard__order-contents">{order.contents}</span>
        <span className="dashboard__order-destination">{order.destination}</span>
        <bdi dir="ltr" className="dashboard__order-date">
          {formatAdminCompactDateTime(order.createdAt)}
        </bdi>
      </Link>
    </li>
  )
}

function NewsRow({ item }: { item: DashboardNewsItem }) {
  return (
    <li>
      <Link className="dashboard__row dashboard__news" href={item.href}>
        <span className="dashboard__news-picture">
          {/* eslint-disable-next-line @next/next/no-img-element -- already resized by Payload */}
          {item.pictureUrl && <img src={item.pictureUrl} alt="" />}
        </span>
        <span className="dashboard__news-text">
          <strong>{item.title}</strong>
          <span className="dashboard__quiet">
            {item.kindLabel} · {item.date}
          </span>
        </span>
        <NewsStatusBadge status={item.status} />
      </Link>
    </li>
  )
}

function CountLink({ label, count, href }: DashboardCount) {
  return (
    <Link className="dashboard__count" href={href}>
      <strong>{count}</strong> {label}
    </Link>
  )
}

/**
 * Replaces Payload's default collection-overview grid entirely (rather than
 * using the newer, still-experimental `admin.dashboard` widget API) — this
 * needs a specific, opinionated Hebrew layout, not a grid of independent
 * widgets. NOT wrapped in `DefaultTemplate` here: Payload's own routing
 * (`@payloadcms/next/dist/views/Root/index.js`) already wraps every
 * `templateType: 'default'` view — dashboard included — in one before
 * rendering this component inside it. Wrapping again produced a doubled
 * nav and header, found by actually loading the page, not by reading the
 * types. Styles are in admin-theme.css.
 */
export async function Dashboard(props: AdminViewServerProps) {
  const summary = await getDashboardSummary(props.payload)

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <h1>מה דורש אותי היום</h1>
        <div className="dashboard__actions">
          <Link href="/admin/collections/announcements/create">+ הודעה</Link>
          <Link href="/admin/collections/events/create">+ אירוע</Link>
          <Link href="/admin/collections/books/create">+ ספר</Link>
          <Link href="/admin/globals/schedule">עדכון לוח הזמנים</Link>
        </div>
      </header>

      <section className="dashboard__section">
        <div className="dashboard__section-header">
          <h2>הזמנות לשליחה ({summary.ordersToSendCount})</h2>
          {summary.pendingOrders.count > 0 && <CountLink {...summary.pendingOrders} />}
        </div>
        {summary.ordersToSend.length === 0 ? (
          <p className="dashboard__empty">אין הזמנות שמחכות. כל מה ששולם כבר נשלח.</p>
        ) : (
          <ul className="dashboard__list">
            {summary.ordersToSend.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        )}
        {summary.ordersToSendCount > summary.ordersToSend.length && (
          <Link className="dashboard__more" href={summary.ordersToSendHref}>
            לכל {summary.ordersToSendCount} ההזמנות לשליחה
          </Link>
        )}
      </section>

      <section className="dashboard__section">
        <div className="dashboard__section-header">
          <h2>הודעות ואירועים</h2>
          <a className="dashboard__count" href="/" target="_blank" rel="noreferrer">
            צפייה בדף הבית
          </a>
        </div>
        {summary.news.length === 0 ? (
          <p className="dashboard__empty">אין כרגע הודעות או אירועים.</p>
        ) : (
          <ul className="dashboard__list">
            {summary.news.map((item) => (
              <NewsRow key={item.key} item={item} />
            ))}
          </ul>
        )}
      </section>

      {summary.booksToComplete.length > 0 && (
        <section className="dashboard__section">
          <div className="dashboard__section-header">
            <h2>ספרים שכדאי להשלים</h2>
            {summary.booksToComplete.map((count) => (
              <CountLink key={count.href} {...count} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
