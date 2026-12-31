import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { resolveHomeOpening } from '@/lib/content/homeOpening'
import { savedUntilEdit } from '@/lib/platform/savedUntilEdit'

import type { HomeOpening } from '@/lib/content/homeOpening'

/** The words that open the homepage, as the editor maintains them in the admin. */
export const getHomeOpening = savedUntilEdit('home-opening', async (locale): Promise<HomeOpening> => {
  const payload = await getPayload({ config })
  const homePage = await payload.findGlobal({ slug: 'homePage', locale })
  return resolveHomeOpening(homePage, getDictionary(locale).home)
})
