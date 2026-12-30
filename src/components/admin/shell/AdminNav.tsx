import { EntityType, groupNavItems } from '@payloadcms/ui/shared'
import Image from 'next/image'

import { AdminSearch } from './AdminSearch.tsx'
import { NavLinks } from './NavLinks.tsx'
import { NavPanel } from './NavPanel.tsx'
import { NewVersionNotice } from './NewVersionNotice.tsx'
import { PhoneTabBar } from './PhoneTabBar.tsx'
import { buildAdminNavigation } from '../../../lib/admin/adminNavigation.ts'
import { countOrdersToSend } from '../../../lib/admin/ordersToSend.ts'

import type { ServerProps } from 'payload'

/**
 * The frame around every page, in place of Payload's own menu: a side menu on a
 * laptop, and on a phone a bar of the everyday pages with the rest behind it.
 * What it lists still comes from the config (admin.group and the order of the
 * collections) and from what the user may read.
 */
export async function AdminNav({ i18n, payload, permissions, visibleEntities }: ServerProps) {
  if (!permissions) return null

  const visibleCollections = payload.config.collections.filter(({ slug }) => visibleEntities?.collections.includes(slug))
  const visibleGlobals = payload.config.globals.filter(({ slug }) => visibleEntities?.globals.includes(slug))
  const navigation = buildAdminNavigation(
    groupNavItems(
      [
        ...visibleCollections.map((entity) => ({ type: EntityType.collection as const, entity })),
        ...visibleGlobals.map((entity) => ({ type: EntityType.global as const, entity })),
      ],
      permissions,
      i18n,
    ),
  )
  const ordersToSend = await countOrdersToSend(payload)

  return (
    <>
      <NewVersionNotice />
      <NavPanel>
        <div className="admin-nav__brand">
          <Image src="/logo.png" alt="" width={36} height={51} />
          <span>
            <strong>מכון רמח״ל</strong>
            ניהול האתר
          </span>
        </div>
        <AdminSearch navigation={navigation} />
        <NavLinks navigation={navigation} ordersToSend={ordersToSend} />
      </NavPanel>
      <PhoneTabBar ordersToSend={ordersToSend} />
    </>
  )
}
