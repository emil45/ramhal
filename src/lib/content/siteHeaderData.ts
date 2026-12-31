import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { DEFAULT_LOGO_SIZE } from '@/lib/content/logoSize'
import { resolveMenuNames } from '@/lib/content/menuNames'
import { resolveSiteLogo } from '@/lib/content/siteLogo'
import { savedUntilEdit } from '@/lib/platform/savedUntilEdit'

import type { LogoSize } from '@/lib/content/logoSize'
import type { MenuNames } from '@/lib/content/menuNames'
import type { SiteLogo } from '@/lib/content/siteLogo'
import type { Media } from '@/payload-types'

type SiteHeaderContent = { logo: SiteLogo; logoSize: LogoSize; menuNames: MenuNames }

/** The logo, its size and the menu's names, as the editor maintains them in the admin. */
export const getSiteHeader = savedUntilEdit('site-header', async (locale): Promise<SiteHeaderContent> => {
  const payload = await getPayload({ config })
  const header = await payload.findGlobal({ slug: 'siteHeader', locale })
  return {
    logo: resolveSiteLogo((header.logo as Media | null | undefined) ?? null),
    logoSize: header.logoSize ?? DEFAULT_LOGO_SIZE,
    menuNames: resolveMenuNames(header.menuNames, getDictionary(locale).nav),
  }
})
