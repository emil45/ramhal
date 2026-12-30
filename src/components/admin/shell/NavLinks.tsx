'use client'

import { useNav } from '@payloadcms/ui'
import { ChevronDown, ExternalLink, House, LogOut } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { DestinationIcon } from './DestinationIcon.tsx'
import { ADMIN_HOME_PATH, inHebrew, isCurrentDestination, RARELY_USED_GROUP } from '../../../lib/admin/adminNavigation.ts'

import type { AdminDestination, AdminNavigationGroup } from '../../../lib/admin/adminNavigation.ts'

const LOGOUT_PATH = `${ADMIN_HOME_PATH}/logout`

/** Every page of the admin, by group. The settings stay folded until one of them is on screen. */
export function NavLinks({ navigation, ordersToSend }: { navigation: AdminNavigationGroup[]; ordersToSend: number }) {
  const pathname = usePathname()
  const { setNavOpen } = useNav()

  // On a tablet Payload leaves the menu open over the page it just opened.
  function closeMenu() {
    setNavOpen(false)
  }

  function currentPage(href: string) {
    return isCurrentDestination(href, pathname) ? 'page' : undefined
  }

  function renderLinks(destinations: AdminDestination[]) {
    return destinations.map(({ slug, label, href }) => (
      <Link key={slug} className="admin-nav__link" href={inHebrew(href)} prefetch={false} aria-current={currentPage(href)} onClick={closeMenu}>
        <DestinationIcon slug={slug} />
        {label}
        {slug === 'orders' && ordersToSend > 0 && (
          <span className="admin-nav__count" title="הזמנות לשליחה">
            {ordersToSend}
          </span>
        )}
      </Link>
    ))
  }

  return (
    <nav className="admin-nav__links" aria-label="תפריט ראשי">
      <Link className="admin-nav__link" href={ADMIN_HOME_PATH} prefetch={false} aria-current={currentPage(ADMIN_HOME_PATH)} onClick={closeMenu}>
        <House aria-hidden className="admin-icon" />
        ראשי
      </Link>

      {navigation.map(({ label, destinations }) =>
        label === RARELY_USED_GROUP ? (
          <details key={label} className="admin-nav__group" open={destinations.some(({ href }) => isCurrentDestination(href, pathname))}>
            <summary className="admin-nav__heading">
              {label}
              <ChevronDown aria-hidden className="admin-icon" />
            </summary>
            {renderLinks(destinations)}
          </details>
        ) : (
          <section key={label} className="admin-nav__group">
            <h2 className="admin-nav__heading">{label}</h2>
            {renderLinks(destinations)}
          </section>
        ),
      )}

      <div className="admin-nav__footer">
        <a className="admin-nav__link" href="/" target="_blank" rel="noreferrer">
          <ExternalLink aria-hidden className="admin-icon" />
          צפייה באתר
        </a>
        <Link className="admin-nav__link" href={LOGOUT_PATH} prefetch={false}>
          <LogOut aria-hidden className="admin-icon" />
          התנתקות
        </Link>
      </div>
    </nav>
  )
}
