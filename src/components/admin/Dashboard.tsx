import { Plus } from 'lucide-react'
import Link from 'next/link'

import { DashboardNews } from './DashboardNews.tsx'
import { DashboardOrders } from './DashboardOrders.tsx'
import { formatAdminDay, greeting } from '../../lib/admin/adminDateTime.ts'
import { inHebrew } from '../../lib/admin/adminNavigation.ts'
import { getDashboardSummary, SALES_PERIOD_DAYS } from '../../lib/admin/dashboardData.ts'
import { formatHebrewDate } from '../../lib/locale/hebrewDate.ts'

import type { AdminViewServerProps } from 'payload'

const QUICK_ADDITIONS = [
  { label: 'הודעה', href: '/admin/collections/announcements/create' },
  { label: 'אירוע', href: '/admin/collections/events/create' },
  { label: 'ספר', href: '/admin/collections/books/create' },
]

/**
 * The editor's day on one page: the parcels to send, handled right here, and
 * beside them what the homepage shows and what else is waiting. It replaces
 * Payload's grid of collections. Not wrapped in `DefaultTemplate`: Payload
 * already wraps every `templateType: 'default'` view in one, and a second
 * would double the menu and the header.
 */
export async function Dashboard({ payload }: AdminViewServerProps) {
  const now = new Date()
  const summary = await getDashboardSummary(payload, now)

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <div>
          <h1>{greeting(now)}</h1>
          <p>
            {formatAdminDay(now)} · {formatHebrewDate(now, 'he')}
          </p>
        </div>
        <div className="dashboard__actions">
          {QUICK_ADDITIONS.map(({ label, href }) => (
            <Link key={href} className="admin-button" href={inHebrew(href)} prefetch={false}>
              <Plus aria-hidden className="admin-icon" />
              {label}
            </Link>
          ))}
        </div>
      </header>

      <div className="dashboard__columns">
        <DashboardOrders orders={summary.ordersToSend} totalCount={summary.ordersToSendCount} now={now} />

        <div className="dashboard__side">
          <section className="admin-card">
            <h2>נמכר ב־{SALES_PERIOD_DAYS} הימים האחרונים</h2>
            {summary.recentSales.orderCount === 0 ? (
              <p className="dashboard__quiet">עדיין אין הזמנות ששולמו.</p>
            ) : (
              <>
                <p className="dashboard__sales">
                  {summary.recentSales.totals.map((total) => (
                    <strong key={total}>{total}</strong>
                  ))}
                </p>
                <p className="dashboard__quiet">
                  {summary.recentSales.orderCount === 1 ? 'הזמנה אחת ששולמה' : `${summary.recentSales.orderCount} הזמנות ששולמו`}
                </p>
              </>
            )}
          </section>

          <DashboardNews news={summary.news} />

          {summary.tasks.length > 0 && (
            <section className="admin-card">
              <h2>כדאי לבדוק</h2>
              <ul className="dashboard__tasks">
                {summary.tasks.map(({ label, count, href }) => (
                  <li key={href}>
                    <Link href={href} prefetch={false}>
                      {label}
                      <strong>{count}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
