'use client'

import { useNav } from '@payloadcms/ui'
import { House, Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { DestinationIcon } from './DestinationIcon.tsx'
import { ADMIN_HOME_PATH, inHebrew, isCurrentDestination } from '../../../lib/admin/adminNavigation.ts'

const EVERYDAY_PAGES = [
  { slug: 'orders', label: 'הזמנות', href: '/admin/collections/orders' },
  { slug: 'books', label: 'ספרים', href: '/admin/collections/books' },
  { slug: 'announcements', label: 'הודעות', href: '/admin/collections/announcements' },
]

/** The bar at the bottom of a phone: the everyday pages within reach of a thumb, and the full menu. */
export function PhoneTabBar({ ordersToSend }: { ordersToSend: number }) {
  const pathname = usePathname()
  const { hydrated, navOpen, setNavOpen } = useNav()

  function currentPage(href: string) {
    return isCurrentDestination(href, pathname) ? 'page' : undefined
  }

  return (
    <nav className="phone-tabs" aria-label="ניווט מהיר">
      <Link className="phone-tabs__tab" href={ADMIN_HOME_PATH} prefetch={false} aria-current={currentPage(ADMIN_HOME_PATH)}>
        <House aria-hidden className="admin-icon" />
        ראשי
      </Link>
      {EVERYDAY_PAGES.map(({ slug, label, href }) => (
        <Link key={slug} className="phone-tabs__tab" href={inHebrew(href)} prefetch={false} aria-current={currentPage(href)}>
          <DestinationIcon slug={slug} />
          {label}
          {slug === 'orders' && ordersToSend > 0 && <span className="phone-tabs__count">{ordersToSend}</span>}
        </Link>
      ))}
      <button type="button" className="phone-tabs__tab" aria-expanded={hydrated && navOpen} onClick={() => setNavOpen(true)}>
        <Menu aria-hidden className="admin-icon" />
        תפריט
      </button>
    </nav>
  )
}
