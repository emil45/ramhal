import Link from 'next/link'

import { NavOpenOnLaptops } from './NavOpenOnLaptops.tsx'
import { countOrdersToSend, ORDERS_TO_SEND_HREF } from '../../lib/admin/ordersToSend.ts'

import type { ServerProps } from 'payload'

/**
 * The top of the menu: the places the editor goes every day, above the full
 * list of collections. The count is the one thing that asks for attention.
 */
export async function NavShortcuts({ payload }: ServerProps) {
  const ordersToSend = await countOrdersToSend(payload)

  return (
    <div className="nav-shortcuts">
      <NavOpenOnLaptops />
      <Link href="/admin" prefetch={false}>
        ראשי
      </Link>
      <Link href={ORDERS_TO_SEND_HREF} prefetch={false}>
        הזמנות לשליחה
        {ordersToSend > 0 && <span className="nav-shortcuts__count">{ordersToSend}</span>}
      </Link>
      <a href="/" target="_blank" rel="noreferrer">
        צפייה באתר
      </a>
    </div>
  )
}
