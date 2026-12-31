import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { resolveHomeOpening } from '@/lib/content/homeOpening'

import type { HomeOpening } from '@/lib/content/homeOpening'
import type { Locale } from '@/lib/locale/locale'

/** The words that open the homepage, as the editor maintains them in the admin. */
export const getHomeOpening = cache(async (locale: Locale): Promise<HomeOpening> => {
  const payload = await getPayload({ config })
  const homePage = await payload.findGlobal({ slug: 'homePage', locale })
  return resolveHomeOpening(homePage, getDictionary(locale).home)
})
