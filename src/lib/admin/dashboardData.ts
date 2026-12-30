import { daysBefore, formatAdminDate } from './adminDateTime.ts'
import { adminListFilterHref } from './adminListFilters.ts'
import { summariseNews } from './newsSummary.ts'
import { ORDERS_LIST_PATH, ORDERS_TO_SEND } from './ordersToSend.ts'
import { salesTotals } from './salesTotals.ts'

import type { Payload } from 'payload'
import type { NewsKind, NewsStatus } from './newsStatus.ts'
import type { Announcement, Event, Order } from '@/payload-types'

const BOOKS_LIST_PATH = '/admin/collections/books'
const ORDERS_ON_DASHBOARD = 8
export const SALES_PERIOD_DAYS = 30

export type DashboardNewsItem = {
  key: string
  href: string
  title: string
  kindLabel: string
  date: string
  pictureId: number | null
  status: NewsStatus
}

export type DashboardTask = { label: string; count: number; href: string }

export type DashboardSummary = {
  /** The orders waiting longest, so none is forgotten at the end of a list. */
  ordersToSend: Order[]
  ordersToSendCount: number
  recentSales: { orderCount: number; totals: string[] }
  news: DashboardNewsItem[]
  /** Smaller things worth doing when there is time; one with a count of zero is left out. */
  tasks: DashboardTask[]
}

function newsItem(kind: NewsKind, news: Announcement | Event, now: Date): DashboardNewsItem {
  const collection = kind === 'event' ? 'events' : 'announcements'
  const { status, leadingPicture } = summariseNews(kind, news, now)
  return {
    key: `${kind}-${news.id}`,
    href: `/admin/collections/${collection}/${news.id}`,
    title: news.displayTitle ?? '',
    kindLabel: kind === 'event' ? 'אירוע' : 'הודעה',
    date: formatAdminDate(news.startsAt),
    pictureId: leadingPicture?.mediaId ?? null,
    status,
  }
}

/** Everything the dashboard shows, in one place: every number is a real query against the current database. */
export async function getDashboardSummary(payload: Payload, now: Date): Promise<DashboardSummary> {
  const [ordersToSend, recentSales, pendingOrders, outOfStock, missingCover, missingDescription, missingPrice, events, announcements] =
    await Promise.all([
      payload.find({ collection: 'orders', where: ORDERS_TO_SEND, sort: 'createdAt', limit: ORDERS_ON_DASHBOARD, depth: 0 }),
      payload.find({
        collection: 'orders',
        where: { and: [{ paymentStatus: { equals: 'paid' } }, { createdAt: { greater_than: daysBefore(now, SALES_PERIOD_DAYS) } }] },
        select: { total: true, currency: true },
        pagination: false,
        depth: 0,
      }),
      payload.count({ collection: 'orders', where: { paymentStatus: { equals: 'pending' } } }),
      payload.count({ collection: 'books', where: { inStock: { equals: false } } }),
      payload.count({ collection: 'books', where: { cover: { exists: false } } }),
      payload.count({ collection: 'books', where: { description: { exists: false } } }),
      payload.count({ collection: 'books', where: { price: { exists: false } } }),
      payload.find({ collection: 'events', locale: 'all', pagination: false, sort: 'startsAt', depth: 0 }),
      payload.find({ collection: 'announcements', locale: 'all', pagination: false, sort: '-startsAt', depth: 0 }),
    ])

  return {
    ordersToSend: ordersToSend.docs,
    ordersToSendCount: ordersToSend.totalDocs,
    recentSales: { orderCount: recentSales.docs.length, totals: salesTotals(recentSales.docs) },
    // Announcements before events: the order of the homepage itself (buildNewsStream).
    news: [
      ...announcements.docs.map((announcement) => newsItem('announcement', announcement, now)),
      ...events.docs.map((event) => newsItem('event', event, now)),
    ],
    tasks: [
      {
        label: 'הזמנות שלא שולמו',
        count: pendingOrders.totalDocs,
        href: adminListFilterHref(ORDERS_LIST_PATH, [['paymentStatus', 'equals', 'pending']]),
      },
      { label: 'ספרים שאזלו', count: outOfStock.totalDocs, href: adminListFilterHref(BOOKS_LIST_PATH, [['inStock', 'equals', 'false']]) },
      { label: 'ספרים בלי מחיר', count: missingPrice.totalDocs, href: adminListFilterHref(BOOKS_LIST_PATH, [['price', 'exists', 'false']]) },
      { label: 'ספרים בלי עטיפה', count: missingCover.totalDocs, href: adminListFilterHref(BOOKS_LIST_PATH, [['cover', 'exists', 'false']]) },
      { label: 'ספרים בלי תיאור', count: missingDescription.totalDocs, href: adminListFilterHref(BOOKS_LIST_PATH, [['description', 'exists', 'false']]) },
    ].filter(({ count }) => count > 0),
  }
}
