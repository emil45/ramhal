import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { DEFAULT_LOGO_SIZE } from '@/lib/content/logoSize'
import { resolveMenuNames } from '@/lib/content/menuNames'

import type { LogoSize } from '@/lib/content/logoSize'
import type { MenuNames } from '@/lib/content/menuNames'
import type { Locale } from '@/lib/locale/locale'

/** The logo's size and the menu's names, as the editor maintains them in the admin. */
export const getSiteHeader = cache(async (locale: Locale): Promise<{ logoSize: LogoSize; menuNames: MenuNames }> => {
  const payload = await getPayload({ config })
  const header = await payload.findGlobal({ slug: 'siteHeader', locale })
  return {
    logoSize: header.logoSize ?? DEFAULT_LOGO_SIZE,
    menuNames: resolveMenuNames(header.menuNames, getDictionary(locale).nav),
  }
})
